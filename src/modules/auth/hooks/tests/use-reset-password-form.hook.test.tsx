import { jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';

import { apiFail, apiOk, mockApi } from '@test-utils/mock-api';
import { appWrapper, freshStore, useRouterProbe } from '@test-utils/render-app';
import { useResetPasswordForm } from '../use-reset-password-form.hook';

const csrf = () => apiOk({ csrfToken: 'previo-1' });
const NEW_PASSWORD = 'otra frase bastante larga';

function setup(entry = '/reset-password#token=abc') {
  const store = freshStore();
  const view = renderHook(
    () => {
      const reset = useResetPasswordForm();
      return { reset, errors: reset.form.formState.errors, router: useRouterProbe() };
    },
    { wrapper: appWrapper(store, entry) },
  );
  return { ...view, store };
}

async function submit(result: ReturnType<typeof setup>['result']) {
  act(() => {
    result.current.reset.form.setValue('newPassword', NEW_PASSWORD);
  });
  await act(async () => {
    result.current.reset.onSubmit();
    await Promise.resolve();
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useResetPasswordForm', () => {
  it('RF-12 (006): sin token, el enlace no es válido', () => {
    expect(setup('/reset-password').result.current.reset.status).toBe('invalid');
  });

  it('RF-13, RF-14 (006): con éxito cierra la sesión local y va al inicio de sesión con el aviso', async () => {
    const api = mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/reset-password': () => apiOk(null) });
    const { result, store } = setup();
    await submit(result);
    await waitFor(() => {
      expect(result.current.router.location.pathname).toBe('/login');
    });
    expect(await api.bodyOf('POST /auth/reset-password')).toEqual({ token: 'abc', newPassword: NEW_PASSWORD });
    expect(result.current.router.location.state).toEqual({ notice: 'passwordReset' });
    expect(store.getState().auth.status).toBe('anonymous');
  });

  it('RF-15 (006): VALIDATION_ERROR en token deja el enlace como no válido', async () => {
    mockApi({
      'GET /auth/csrf': csrf,
      'POST /auth/reset-password': () => apiFail(400, 'VALIDATION_ERROR', [{ field: 'token', message: 'x' }]),
    });
    const { result } = setup();
    await submit(result);
    await waitFor(() => {
      expect(result.current.reset.status).toBe('invalid');
    });
  });

  it('RF-15 (006): un error inesperado va al error general y conserva lo escrito', async () => {
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/reset-password': () => apiFail(500, 'INTERNAL_ERROR') });
    const { result } = setup();
    await submit(result);
    await waitFor(() => {
      expect(result.current.reset.formError).toBe('Algo ha fallado. Inténtalo de nuevo en unos segundos.');
    });
    expect(result.current.reset.status).toBe('ready');
    expect(result.current.reset.form.getValues('newPassword')).toBe(NEW_PASSWORD);
  });
});
