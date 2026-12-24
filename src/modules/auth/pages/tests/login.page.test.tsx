import { jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { apiFail, apiOk, mockApi } from '@test-utils/mock-api';
import { AppUnderTest, freshStore, routerAt } from '@test-utils/render-app';
import { APP_ROUTES } from '@shared/router/router';
import { sessionEnded } from '../../store/auth.slice';

const USER = { id: 'u1', email: 'ana@example.com', name: 'Ana', createdAt: '2026-10-29T10:00:00.000Z' };
const csrf = () => apiOk({ csrfToken: 'previo-1' });

function renderLogin(path: Parameters<typeof routerAt>[1] = '/login') {
  const store = freshStore();
  store.dispatch(sessionEnded());
  const router = routerAt(APP_ROUTES, path);
  render(<AppUnderTest store={store} router={router} />);
  return { store, router };
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('LoginPage', () => {
  it('muestra el formulario con etiquetas y el enlace al registro', () => {
    renderLogin();
    expect(screen.getByRole('heading', { level: 1, name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('link', { name: 'Crear una cuenta' })).toHaveAttribute('href', '/register');
  });

  it('RF-02: muestra los errores bajo cada campo sin llamar a la API', async () => {
    const user = userEvent.setup();
    const api = mockApi({});
    renderLogin();
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Escribe tu email.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Escribe tu email.');
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription('Escribe tu contraseña.');
    expect(api.requests).toHaveLength(0);
  });

  it('RF-07: tras entrar vuelve a la pantalla de returnTo, solo con teclado', async () => {
    const user = userEvent.setup();
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/login': () => apiOk({ user: USER, csrfToken: 's' }) });
    const { router } = renderLogin('/login?returnTo=%2Fhistory&reason=expired');
    expect(screen.getByRole('status')).toHaveTextContent('Tu sesión ha caducado. Inicia sesión de nuevo.');
    await user.tab();
    await user.keyboard('ana@example.com');
    await user.tab();
    await user.keyboard('correct horse battery{Enter}');
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/history');
    });
  });

  it('RF-04: credenciales incorrectas → alerta con el mensaje genérico', async () => {
    const user = userEvent.setup();
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/login': () => apiFail(401, 'INVALID_CREDENTIALS') });
    renderLogin();
    await user.type(screen.getByLabelText('Email'), 'ana@example.com');
    await user.type(screen.getByLabelText('Contraseña'), 'mala');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El email o la contraseña no son correctos.');
  });

  it('RF-21 (006): tras registrarse, el email ya escrito, el aviso único y el enlace para pedir otro email', async () => {
    const user = userEvent.setup();
    const { router } = renderLogin({ pathname: '/login', state: { notice: 'registered', email: 'ana@example.com' } });
    expect(screen.getByLabelText('Email')).toHaveValue('ana@example.com');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Cuenta creada. Revisa tu email y abre el enlace para verificarla. ¿No te llega? Pide otro enlace',
    );
    await user.click(screen.getByRole('link', { name: 'Pide otro enlace' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/resend-verification');
    });
    await screen.findByRole('heading', { level: 1, name: 'Reenviar email de verificación' });
    expect(screen.getByLabelText('Email')).toHaveValue('ana@example.com');
  });

  it.each([
    ['verified', 'Email verificado. Ya puedes iniciar sesión.'],
    ['passwordReset', 'Contraseña restablecida. Inicia sesión con la nueva.'],
    ['passwordChanged', 'Contraseña cambiada. Inicia sesión con la nueva.'],
  ])('RF-04, RF-14, RF-20 (006): muestra el aviso %s', (notice, text) => {
    renderLogin({ pathname: '/login', state: { notice } });
    expect(screen.getByRole('status')).toHaveTextContent(text);
  });

  it('RF-01 (007): tras borrar la cuenta muestra el aviso de cuenta eliminada', () => {
    renderLogin({ pathname: '/login', state: { notice: 'accountDeleted' } });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Tu cuenta y todos sus datos se han eliminado. Te enviaremos un email para confirmarlo.',
    );
  });

  it('RF-16 (006): «¿Olvidaste tu contraseña?» lleva a /forgot-password con el email escrito', async () => {
    const user = userEvent.setup();
    const { router } = renderLogin();
    await user.type(screen.getByLabelText('Email'), 'ana@example.com');
    await user.click(screen.getByRole('link', { name: '¿Olvidaste tu contraseña?' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/forgot-password');
    });
    expect(await screen.findByRole('heading', { level: 1, name: 'Recuperar contraseña' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue('ana@example.com');
  });

  it('RF-17 (006): EMAIL_NOT_VERIFIED muestra el error con el enlace para pedir otro email', async () => {
    const user = userEvent.setup();
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/login': () => apiFail(403, 'EMAIL_NOT_VERIFIED') });
    const { router } = renderLogin();
    await user.type(screen.getByLabelText('Email'), 'ana@example.com');
    await user.type(screen.getByLabelText('Contraseña'), 'correct horse battery');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Tienes que verificar tu email antes de iniciar sesión. Revisa tu correo.',
    );
    expect(screen.getByLabelText('Contraseña')).toHaveValue('correct horse battery');
    await user.click(screen.getByRole('link', { name: 'Pedir otro enlace' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/resend-verification');
    });
    await screen.findByRole('heading', { level: 1, name: 'Reenviar email de verificación' });
    expect(screen.getByLabelText('Email')).toHaveValue('ana@example.com');
  });

  it('RF-17 (006): otros errores no muestran el enlace para pedir otro email', async () => {
    const user = userEvent.setup();
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/login': () => apiFail(401, 'INVALID_CREDENTIALS') });
    renderLogin();
    await user.type(screen.getByLabelText('Email'), 'ana@example.com');
    await user.type(screen.getByLabelText('Contraseña'), 'mala');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await screen.findByRole('alert');
    expect(screen.queryByRole('link', { name: 'Pedir otro enlace' })).not.toBeInTheDocument();
  });
});

describe('LoginPage con Turnstile (spec 005)', () => {
  it('RF-01: muestra el widget entre los campos y el botón, y anuncia la comprobación completada', async () => {
    renderLogin();
    const status = await screen.findByText('Comprobación completada.');
    const field = screen.getByLabelText('Contraseña', { exact: true });
    const submit = screen.getByRole('button', { name: 'Entrar' });
    // El widget va después del último campo y antes del botón de enviar
    expect(field.compareDocumentPosition(status) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(status.compareDocumentPosition(submit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
