import { jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';

import { attachTurnstile } from '@test-utils/fake-turnstile';
import { apiFail, apiOk, mockApi } from '@test-utils/mock-api';
import { appWrapper, freshStore } from '@test-utils/render-app';
import { useRequestLinkForm, type RequestLinkKind } from '../use-request-link-form.hook';

const csrf = () => apiOk({ csrfToken: 'previo-1' });

async function setup(kind: RequestLinkKind, entry: Parameters<typeof appWrapper>[1] = '/forgot-password') {
  const view = renderHook(
    () => {
      const link = useRequestLinkForm(kind);
      return { link, errors: link.form.formState.errors };
    },
    { wrapper: appWrapper(freshStore(), entry) },
  );
  await attachTurnstile(() => view.result.current.link.turnstile);
  return view;
}

async function submit(result: Awaited<ReturnType<typeof setup>>['result'], email: string) {
  act(() => {
    result.current.link.form.setValue('email', email);
  });
  await act(async () => {
    result.current.link.onSubmit();
    await Promise.resolve();
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useRequestLinkForm', () => {
  it.each([
    ['resend', 'POST /auth/resend-verification'],
    ['forgot', 'POST /auth/forgot-password'],
  ] as const)('RF-08, RF-09 (006): %s envía a %s y pasa a enviado', async (kind, route) => {
    const api = mockApi({ 'GET /auth/csrf': csrf, [route]: () => apiOk(null) });
    const { result } = await setup(kind);
    await submit(result, 'ana@example.com');
    await waitFor(() => {
      expect(result.current.link.sent).toBe(true);
    });
    expect(api.requests.map((request) => `${request.method} ${new URL(request.url).pathname}`)).toContain(route);
  });

  it('RF-10 (006): escribe el email del estado de navegación', async () => {
    const { result } = await setup('forgot', { pathname: '/forgot-password', state: { email: 'ana@example.com' } });
    expect(result.current.link.form.getValues('email')).toBe('ana@example.com');
  });

  it('RF-22 (006): VALIDATION_ERROR del email lo marca en su campo y no pasa a enviado', async () => {
    mockApi({
      'GET /auth/csrf': csrf,
      'POST /auth/forgot-password': () => apiFail(400, 'VALIDATION_ERROR', [{ field: 'email', message: 'x' }]),
    });
    const { result } = await setup('forgot');
    await submit(result, 'ana@example.com');
    await waitFor(() => {
      expect(result.current.errors.email?.message).toBe('Revisa este campo.');
    });
    expect(result.current.link.sent).toBe(false);
  });

  it('001 RF-44: sin conexión, el error general', async () => {
    mockApi({ 'GET /auth/csrf': () => Promise.reject(new TypeError('Failed to fetch')) });
    const { result } = await setup('resend');
    await submit(result, 'ana@example.com');
    await waitFor(() => {
      expect(result.current.link.formError).toBe(
        'No hay conexión con el servidor. Comprueba tu conexión e inténtalo de nuevo.',
      );
    });
  });
});
