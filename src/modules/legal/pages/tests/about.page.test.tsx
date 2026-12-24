import { render, screen } from '@testing-library/react';

import { AppUnderTest, freshStore, routerAt } from '@test-utils/render-app';
import { APP_ROUTES } from '@shared/router/router';
import { sessionEnded } from '@modules/auth';

describe('AboutPage', () => {
  it('RF-03, RF-07: qué es Kompitu, contacto y cada cookie o dato guardado con quién, para qué y cuánto', () => {
    const store = freshStore();
    store.dispatch(sessionEnded());
    render(<AppUnderTest store={store} router={routerAt(APP_ROUTES, '/about')} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Sobre Kompitu y cookies' })).toBeInTheDocument();
    expect(screen.getByText(/proyecto personal de portfolio creado por Yandry/)).toBeInTheDocument();
    expect(screen.getByText('Contacto: rafaelvillagomez.dev@gmail.com.')).toBeInTheDocument();
    expect(screen.getByText(/no te pide consentimiento \(LSSI, art\. 22\.2\)/)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'access_token',
      'refresh_token',
      'cf.turnstile.u',
    ]);
    expect(screen.getByText('15 minutos; se renueva mientras usas Kompitu.')).toBeInTheDocument();
  });
});
