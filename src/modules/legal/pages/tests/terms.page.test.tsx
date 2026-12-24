import { render, screen } from '@testing-library/react';

import { AppUnderTest, freshStore, routerAt } from '@test-utils/render-app';
import { APP_ROUTES } from '@shared/router/router';
import { sessionEnded, sessionStarted } from '@modules/auth';

const USER = { id: 'u1', email: 'ana@example.com', name: null, createdAt: '2026-10-29T10:00:00.000Z' };

function renderAt(path: string, signedIn: boolean) {
  const store = freshStore();
  store.dispatch(signedIn ? sessionStarted({ user: USER, csrfToken: 'sesion-1' }) : sessionEnded());
  render(<AppUnderTest store={store} router={routerAt(APP_ROUTES, path)} />);
}

describe('TermsPage', () => {
  it.each([false, true])('RF-03: /terms se abre con o sin sesión (con sesión: %s)', (signedIn) => {
    renderAt('/terms', signedIn);
    expect(screen.getByRole('heading', { level: 1, name: 'Condiciones de uso' })).toBeInTheDocument();
  });

  it('RF-06: proyecto de demostración, 14 años, baja desde «Cuenta» y ley española con los derechos del consumidor', () => {
    renderAt('/terms', false);
    expect(screen.getByRole('heading', { level: 2, name: 'Un proyecto de demostración' })).toBeInTheDocument();
    expect(screen.getByText(/no guardes en Kompitu nada que no quieras perder/)).toBeInTheDocument();
    expect(screen.getByText(/al menos 14 años/)).toBeInTheDocument();
    expect(screen.getByText(/desde «Cuenta», en «Borrar cuenta»/)).toBeInTheDocument();
    expect(screen.getByText(/se rigen por la ley española.*que no se puedan renunciar/)).toBeInTheDocument();
  });
});
