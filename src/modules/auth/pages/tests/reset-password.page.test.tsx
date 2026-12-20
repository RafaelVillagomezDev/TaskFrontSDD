import { jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { apiFail, apiOk, mockApi } from '@test-utils/mock-api';
import { AppUnderTest, freshStore, routerAt } from '@test-utils/render-app';
import {
  FakeBroadcastChannel,
  installFakeBroadcastChannel,
  restoreBroadcastChannel,
} from '@test-utils/fake-broadcast-channel';
import { APP_ROUTES } from '@shared/router/router';
import { sessionEnded, sessionStarted } from '../../store/auth.slice';

const USER = { id: 'u1', email: 'ana@example.com', name: null, createdAt: '2026-10-29T10:00:00.000Z' };
const NEW_PASSWORD = 'otra frase bastante larga';
const csrf = () => apiOk({ csrfToken: 'previo-1' });

function renderReset(path = '/reset-password#token=abc', signedIn = false) {
  const store = freshStore();
  store.dispatch(signedIn ? sessionStarted({ user: USER, csrfToken: 'sesion-1' }) : sessionEnded());
  const router = routerAt(APP_ROUTES, path);
  render(<AppUnderTest store={store} router={router} />);
  return { router, store, user: userEvent.setup() };
}

beforeEach(() => {
  installFakeBroadcastChannel();
});

afterEach(() => {
  restoreBroadcastChannel();
  jest.restoreAllMocks();
});

describe('ResetPasswordPage', () => {
  it('RF-12, RF-13 (006): quita el token de la URL y muestra la contraseña nueva oculta, con su ayuda', async () => {
    const { router } = renderReset();
    expect(screen.getByRole('heading', { level: 1, name: 'Elige una contraseña nueva' })).toBeInTheDocument();
    const field = screen.getByLabelText('Contraseña nueva');
    expect(field).toHaveAttribute('type', 'password');
    expect(field).toHaveAttribute('autocomplete', 'new-password');
    expect(field).toHaveAccessibleDescription('Entre 12 y 128 caracteres.');
    await waitFor(() => {
      expect(router.state.location.hash).toBe('');
    });
  });

  it('RF-22 (006): valida la contraseña sin llamar a la API', async () => {
    const api = mockApi({});
    const { user } = renderReset();
    await user.type(screen.getByLabelText('Contraseña nueva'), 'corta');
    await user.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
    expect(await screen.findByText('La contraseña debe tener al menos 12 caracteres.')).toBeInTheDocument();
    expect(api.requests).toHaveLength(0);
  });

  it('RF-13, RF-14 (006): sin sesión, envía token y contraseña y lleva al inicio de sesión con el aviso', async () => {
    const api = mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/reset-password': () => apiOk(null) });
    const { router, user } = renderReset();
    await user.type(screen.getByLabelText('Contraseña nueva'), NEW_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(await api.bodyOf('POST /auth/reset-password')).toEqual({ token: 'abc', newPassword: NEW_PASSWORD });
    expect(await screen.findByRole('status')).toHaveTextContent('Contraseña restablecida. Inicia sesión con la nueva.');
  });

  it('RF-14, RF-23 (006): con sesión abierta, se abre, la cierra en esta y las demás pestañas y va al inicio de sesión', async () => {
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/reset-password': () => apiOk(null) });
    const { router, store, user } = renderReset('/reset-password#token=abc', true);
    await user.type(screen.getByLabelText('Contraseña nueva'), NEW_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(store.getState().auth.status).toBe('anonymous');
    expect(FakeBroadcastChannel.posted.map(({ message }) => message)).toEqual([
      { type: 'session-ended', reason: 'signedOut' },
    ]);
    expect(await screen.findByRole('status')).toHaveTextContent('Contraseña restablecida.');
  });

  it('RF-15 (006): INVALID_EMAIL_TOKEN sustituye el formulario por el enlace no válido', async () => {
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/reset-password': () => apiFail(400, 'INVALID_EMAIL_TOKEN') });
    const { user } = renderReset();
    await user.type(screen.getByLabelText('Contraseña nueva'), NEW_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
    expect(await screen.findByRole('status')).toHaveTextContent('El enlace no es válido o ha caducado.');
    expect(screen.getByRole('link', { name: 'Pedir otro enlace' })).toHaveAttribute('href', '/forgot-password');
    expect(screen.queryByLabelText('Contraseña nueva')).not.toBeInTheDocument();
  });

  it('RF-15 (006): VALIDATION_ERROR en newPassword marca el campo y conserva lo escrito', async () => {
    mockApi({
      'GET /auth/csrf': csrf,
      'POST /auth/reset-password': () => apiFail(400, 'VALIDATION_ERROR', [{ field: 'newPassword', message: 'x' }]),
    });
    const { user } = renderReset();
    await user.type(screen.getByLabelText('Contraseña nueva'), NEW_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
    expect(await screen.findByText('Revisa este campo.')).toBeInTheDocument();
    expect(screen.getByLabelText('Contraseña nueva')).toHaveValue(NEW_PASSWORD);
  });

  it('RF-12 (006): sin token muestra el enlace no válido hacia /forgot-password, sin el formulario', () => {
    renderReset('/reset-password');
    expect(screen.getByRole('status')).toHaveTextContent('El enlace no es válido o ha caducado.');
    expect(screen.getByRole('link', { name: 'Pedir otro enlace' })).toHaveAttribute('href', '/forgot-password');
    expect(screen.queryByLabelText('Contraseña nueva')).not.toBeInTheDocument();
  });
});
