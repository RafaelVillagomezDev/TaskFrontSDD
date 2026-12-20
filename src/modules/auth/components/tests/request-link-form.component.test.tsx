import { jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { apiFail, apiOk, mockApi } from '@test-utils/mock-api';
import { FAKE_TURNSTILE_TOKEN, installFakeTurnstile } from '@test-utils/fake-turnstile';
import { AppUnderTest, freshStore, routerAt } from '@test-utils/render-app';
import { APP_ROUTES } from '@shared/router/router';
import { sessionEnded, sessionStarted } from '../../store/auth.slice';

const USER = { id: 'u1', email: 'ana@example.com', name: null, createdAt: '2026-10-29T10:00:00.000Z' };
const csrf = () => apiOk({ csrfToken: 'previo-1' });

const PAGES = [
  {
    path: '/resend-verification',
    api: 'POST /auth/resend-verification',
    action: 'resend_verification',
    title: 'Reenviar email de verificación',
    sent: 'Si el email pertenece a una cuenta pendiente de verificar, recibirás un enlace en unos minutos.',
  },
  {
    path: '/forgot-password',
    api: 'POST /auth/forgot-password',
    action: 'forgot_password',
    title: 'Recuperar contraseña',
    sent: 'Si el email pertenece a una cuenta, recibirás un enlace para restablecer la contraseña en unos minutos.',
  },
] as const;

function renderPage(path: Parameters<typeof routerAt>[1], signedIn = false) {
  const store = freshStore();
  store.dispatch(signedIn ? sessionStarted({ user: USER, csrfToken: 'sesion-1' }) : sessionEnded());
  const router = routerAt(APP_ROUTES, path);
  render(<AppUnderTest store={store} router={router} />);
  return { router, user: userEvent.setup() };
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe.each(PAGES)('$path', ({ path, api: route, action, title, sent }) => {
  it('RF-07 (006): muestra el formulario con el email, el widget y el enlace al inicio de sesión', async () => {
    renderPage(path);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(await screen.findByText('Comprobación completada.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver a iniciar sesión' })).toHaveAttribute('href', '/login');
  });

  it('RF-08, RF-09 (006): envía email y token de Turnstile y muestra el mensaje que no revela si hay cuenta', async () => {
    const turnstile = installFakeTurnstile({ autoSolve: true });
    const api = mockApi({ 'GET /auth/csrf': csrf, [route]: () => apiOk(null) });
    const { user } = renderPage(path);
    await screen.findByText('Comprobación completada.');
    await user.type(screen.getByLabelText('Email'), ' ana@example.com ');
    await user.click(screen.getByRole('button', { name: 'Enviar enlace' }));
    expect(await screen.findByRole('status')).toHaveTextContent(`${sent} El enlace caduca en 10 minutos.`);
    expect(await api.bodyOf(route)).toEqual({ email: 'ana@example.com', turnstileToken: `${FAKE_TURNSTILE_TOKEN}-1` });
    // Acción exacta que la API compara con la de Cloudflare (API-006 RF-10; plan 006, R-4)
    expect(turnstile.lastOptions().action).toBe(action);
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
  });

  it('RF-22 (006): valida el email sin llamar a la API', async () => {
    const api = mockApi({});
    const { user } = renderPage(path);
    await user.click(screen.getByRole('button', { name: 'Enviar enlace' }));
    expect(await screen.findByText('Escribe tu email.')).toBeInTheDocument();
    expect(api.requests).toHaveLength(0);
  });

  it('RF-10 (006): escribe el email que llega en el estado de navegación', () => {
    renderPage({ pathname: path, state: { email: 'ana@example.com' } });
    expect(screen.getByLabelText('Email')).toHaveValue('ana@example.com');
  });

  it('RF-07 (006), 005 RF-08: TURNSTILE_FAILED se muestra bajo el widget y conserva lo escrito', async () => {
    mockApi({ 'GET /auth/csrf': csrf, [route]: () => apiFail(403, 'TURNSTILE_FAILED') });
    const { user } = renderPage(path);
    await screen.findByText('Comprobación completada.');
    await user.type(screen.getByLabelText('Email'), 'ana@example.com');
    await user.click(screen.getByRole('button', { name: 'Enviar enlace' }));
    expect(await screen.findByText('No hemos podido comprobar que eres una persona. Inténtalo de nuevo.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue('ana@example.com');
  });

  it('RF-11 (006): con sesión abierta lleva al tablero', async () => {
    mockApi({});
    const { router } = renderPage(path, true);
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
  });
});
