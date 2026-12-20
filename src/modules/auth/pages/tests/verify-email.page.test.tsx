import { jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { apiFail, apiOk, mockApi } from '@test-utils/mock-api';
import { AppUnderTest, freshStore, routerAt } from '@test-utils/render-app';
import { APP_ROUTES } from '@shared/router/router';
import { sessionEnded, sessionStarted } from '../../store/auth.slice';

const USER = { id: 'u1', email: 'ana@example.com', name: null, createdAt: '2026-10-29T10:00:00.000Z' };
const csrf = () => apiOk({ csrfToken: 'previo-1' });

function renderVerify(path = '/verify-email#token=abc', signedIn = false) {
  const store = freshStore();
  store.dispatch(signedIn ? sessionStarted({ user: USER, csrfToken: 'sesion-1' }) : sessionEnded());
  const router = routerAt(APP_ROUTES, path);
  render(<AppUnderTest store={store} router={router} />);
  return { router, user: userEvent.setup() };
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('VerifyEmailPage', () => {
  it('RF-01, RF-02 (006): quita el token de la URL y no envía nada hasta pulsar el botón', async () => {
    const api = mockApi({});
    const { router } = renderVerify();
    expect(screen.getByRole('heading', { level: 1, name: 'Verifica tu email' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Verificar email' })).toBeEnabled();
    await waitFor(() => {
      expect(router.state.location.hash).toBe('');
    });
    expect(api.requests).toHaveLength(0);
  });

  it('RF-03, RF-04 (006): al pulsar envía el token y lleva al inicio de sesión con el aviso de verificado', async () => {
    const api = mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/verify-email': () => apiOk(null) });
    const { router, user } = renderVerify();
    await user.click(screen.getByRole('button', { name: 'Verificar email' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(await api.bodyOf('POST /auth/verify-email')).toEqual({ token: 'abc' });
    expect(await screen.findByRole('status')).toHaveTextContent('Email verificado. Ya puedes iniciar sesión.');
  });

  it('RF-03 (006): un doble clic verifica una sola vez', async () => {
    const api = mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/verify-email': () => apiOk(null) });
    const { router, user } = renderVerify();
    await user.dblClick(screen.getByRole('button', { name: 'Verificar email' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(api.requests.filter((request) => request.method === 'POST')).toHaveLength(1);
  });

  it.each([
    ['INVALID_EMAIL_TOKEN', () => apiFail(400, 'INVALID_EMAIL_TOKEN')],
    ['VALIDATION_ERROR en token', () => apiFail(400, 'VALIDATION_ERROR', [{ field: 'token', message: 'x' }])],
  ])('RF-05 (006): con %s muestra el enlace no válido y el acceso para pedir otro', async (_name, response) => {
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/verify-email': response });
    const { user } = renderVerify();
    await user.click(screen.getByRole('button', { name: 'Verificar email' }));
    expect(await screen.findByRole('status')).toHaveTextContent('El enlace no es válido o ha caducado.');
    expect(screen.getByRole('link', { name: 'Pedir otro enlace' })).toHaveAttribute('href', '/resend-verification');
    expect(screen.queryByRole('button', { name: 'Verificar email' })).not.toBeInTheDocument();
  });

  it('RF-06 (006): sin token muestra directamente el enlace no válido, sin el botón', () => {
    renderVerify('/verify-email');
    expect(screen.getByRole('status')).toHaveTextContent('El enlace no es válido o ha caducado.');
    expect(screen.queryByRole('button', { name: 'Verificar email' })).not.toBeInTheDocument();
  });

  it('RF-44 (001): un fallo inesperado muestra el error y deja reintentar', async () => {
    mockApi({ 'GET /auth/csrf': () => Promise.reject(new TypeError('Failed to fetch')) });
    const { user } = renderVerify();
    await user.click(screen.getByRole('button', { name: 'Verificar email' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No hay conexión con el servidor.');
    expect(screen.getByRole('button', { name: 'Verificar email' })).toBeEnabled();
  });

  it('RF-23 (006): se abre también con la sesión abierta', () => {
    renderVerify('/verify-email#token=abc', true);
    expect(screen.getByRole('button', { name: 'Verificar email' })).toBeInTheDocument();
  });
});
