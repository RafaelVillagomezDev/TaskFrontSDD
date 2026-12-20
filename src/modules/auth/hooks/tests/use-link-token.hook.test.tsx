import { StrictMode, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';

import { appWrapper, freshStore, useRouterProbe } from '@test-utils/render-app';
import { useLinkToken } from '../use-link-token.hook';

function setup(entry: Parameters<typeof appWrapper>[1], strict = false) {
  const Wrapper = appWrapper(freshStore(), entry);
  const wrapper = strict
    ? ({ children }: { children: ReactNode }) => (
        <StrictMode>
          <Wrapper>{children}</Wrapper>
        </StrictMode>
      )
    : Wrapper;
  return renderHook(() => ({ token: useLinkToken(), router: useRouterProbe() }), { wrapper });
}

describe('useLinkToken', () => {
  it('RF-01 (006): lee el token del fragmento y lo quita de la URL sin añadir una entrada al historial', async () => {
    const { result } = setup('/verify-email?x=1#token=abc123');
    expect(result.current.token).toBe('abc123');
    await waitFor(() => {
      expect(result.current.router.location.hash).toBe('');
    });
    expect(result.current.router.location.pathname).toBe('/verify-email');
    expect(result.current.router.location.search).toBe('?x=1');
    expect(result.current.router.navigationType).toBe('REPLACE');
    // El token sigue en memoria tras quitar el fragmento
    expect(result.current.token).toBe('abc123');
  });

  it.each(['/verify-email', '/verify-email#token=', '/verify-email#token=%20%20', '/verify-email#otro=abc'])(
    'RF-06, RF-12 (006): sin token devuelve null (%s)',
    (entry) => {
      expect(setup(entry).result.current.token).toBeNull();
    },
  );

  it('RF-01 (006): conserva el estado de navegación al quitar el fragmento', async () => {
    const { result } = setup({ pathname: '/reset-password', hash: '#token=abc', state: { from: 'x' } });
    await waitFor(() => {
      expect(result.current.router.location.hash).toBe('');
    });
    expect(result.current.router.location.state).toEqual({ from: 'x' });
  });

  it('RNF-01 (006): en StrictMode el token se conserva tras el doble montaje', async () => {
    const { result } = setup('/reset-password#token=abc', true);
    await waitFor(() => {
      expect(result.current.router.location.hash).toBe('');
    });
    expect(result.current.token).toBe('abc');
  });

  it('una URL sin fragmento no navega', () => {
    const { result } = setup('/verify-email');
    expect(result.current.router.navigationType).toBe('POP');
  });
});
