import { act, renderHook, waitFor } from '@testing-library/react';

import { mockApi } from '@test-utils/mock-api';
import { appWrapper, freshStore, useRouterProbe } from '@test-utils/render-app';
import {
  FakeBroadcastChannel,
  installFakeBroadcastChannel,
  restoreBroadcastChannel,
} from '@test-utils/fake-broadcast-channel';
import { sessionStarted } from '../../store/auth.slice';
import { useEndLocalSession } from '../use-end-local-session.hook';

const USER = { id: 'u1', email: 'ana@example.com', name: 'Ana', createdAt: '2026-10-29T10:00:00.000Z' };

function setup() {
  const store = freshStore();
  store.dispatch(sessionStarted({ user: USER, csrfToken: 'sesion-1' }));
  const view = renderHook(() => ({ end: useEndLocalSession(), router: useRouterProbe() }), {
    wrapper: appWrapper(store, '/account'),
  });
  return { ...view, store };
}

beforeEach(() => {
  installFakeBroadcastChannel();
});

afterEach(() => {
  restoreBroadcastChannel();
});

describe('useEndLocalSession', () => {
  it('RF-20 (006): cierra la sesión local sin llamar a la API y lleva al inicio de sesión con el aviso', async () => {
    const api = mockApi({});
    const { result, store } = setup();
    await act(async () => {
      await result.current.end('passwordChanged');
    });
    await waitFor(() => {
      expect(result.current.router.location.pathname).toBe('/login');
    });
    expect(result.current.router.navigationType).toBe('REPLACE');
    expect(result.current.router.location.state).toEqual({ notice: 'passwordChanged' });
    expect(store.getState().auth.status).toBe('anonymous');
    expect(store.getState().auth.signedOut).toBe(true);
    expect(api.requests).toHaveLength(0);
  });

  it('RF-14 (006), 004 RF-04: avisa a las demás pestañas de que la sesión se cerró', async () => {
    mockApi({});
    const { result } = setup();
    await act(async () => {
      await result.current.end('passwordReset');
    });
    expect(FakeBroadcastChannel.posted.map(({ message }) => message)).toEqual([
      { type: 'session-ended', reason: 'signedOut' },
    ]);
  });

  it('sin aviso, el inicio de sesión se abre sin estado (cierre de sesión)', async () => {
    mockApi({});
    const { result } = setup();
    await act(async () => {
      await result.current.end();
    });
    await waitFor(() => {
      expect(result.current.router.location.pathname).toBe('/login');
    });
    expect(result.current.router.location.state).toBeNull();
  });
});
