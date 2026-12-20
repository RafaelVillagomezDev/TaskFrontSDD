import { jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';

import { apiFail, apiOk, mockApi } from '@test-utils/mock-api';
import { appWrapper, freshStore, useRouterProbe } from '@test-utils/render-app';
import { useVerifyEmail } from '../use-verify-email.hook';

const csrf = () => apiOk({ csrfToken: 'previo-1' });

function setup(entry = '/verify-email#token=abc') {
  return renderHook(() => ({ verify: useVerifyEmail(), router: useRouterProbe() }), {
    wrapper: appWrapper(freshStore(), entry),
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useVerifyEmail', () => {
  it('RF-02 (006): con token está listo y no ha enviado nada', () => {
    const api = mockApi({});
    const { result } = setup();
    expect(result.current.verify.status).toBe('ready');
    expect(api.requests).toHaveLength(0);
  });

  it('RF-06 (006): sin token, el enlace no es válido y verificar no envía nada', async () => {
    const api = mockApi({});
    const { result } = setup('/verify-email');
    expect(result.current.verify.status).toBe('invalid');
    await act(async () => {
      result.current.verify.verify();
      await Promise.resolve();
    });
    expect(api.requests).toHaveLength(0);
  });

  it('RF-04 (006): con éxito va al inicio de sesión con el aviso de verificado', async () => {
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/verify-email': () => apiOk(null) });
    const { result } = setup();
    act(() => {
      result.current.verify.verify();
    });
    await waitFor(() => {
      expect(result.current.router.location.pathname).toBe('/login');
    });
    expect(result.current.router.location.state).toEqual({ notice: 'verified' });
    expect(result.current.router.navigationType).toBe('REPLACE');
  });

  it('RF-05 (006): INVALID_EMAIL_TOKEN deja el enlace como no válido', async () => {
    mockApi({ 'GET /auth/csrf': csrf, 'POST /auth/verify-email': () => apiFail(400, 'INVALID_EMAIL_TOKEN') });
    const { result } = setup();
    act(() => {
      result.current.verify.verify();
    });
    await waitFor(() => {
      expect(result.current.verify.status).toBe('invalid');
    });
    expect(result.current.verify.formError).toBeUndefined();
  });
});
