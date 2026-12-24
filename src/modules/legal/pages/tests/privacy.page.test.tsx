import { render, screen } from '@testing-library/react';

import { AppUnderTest, freshStore, routerAt } from '@test-utils/render-app';
import { APP_ROUTES } from '@shared/router/router';
import { sessionEnded } from '@modules/auth';

function renderPrivacy() {
  const store = freshStore();
  store.dispatch(sessionEnded());
  render(<AppUnderTest store={store} router={routerAt(APP_ROUTES, '/privacy')} />);
}

describe('PrivacyPage', () => {
  it('RF-03, RF-05: responsable con su email, finalidades con su base y conservación hasta la baja', () => {
    renderPrivacy();
    expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidad' })).toBeInTheDocument();
    expect(
      screen.getByText(/responsable de tus datos es Yandry.*rafaelvillagomez\.dev@gmail\.com/),
    ).toBeInTheDocument();
    expect(screen.getByText(/RGPD, art\. 6\.1\.b/)).toBeInTheDocument();
    expect(screen.getByText(/RGPD, art\. 6\.1\.f/)).toBeInTheDocument();
    expect(screen.getByText(/Al borrarla se eliminan tu cuenta y todos sus datos/)).toBeInTheDocument();
  });

  it('RF-05, RF-09: encargados con el alojamiento en Francia, transferencias, derechos ante la AEPD y 14 años', () => {
    renderPrivacy();
    expect(screen.getByText(/Cloudflare.*Resend.*un proveedor de alojamiento en Francia \(Unión Europea\)/)).toBeInTheDocument();
    expect(screen.getByText(/Marco de Privacidad de Datos UE-EE\. UU\./)).toBeInTheDocument();
    expect(screen.getByText(/Agencia Española de Protección de Datos/)).toBeInTheDocument();
    expect(screen.getByText(/no es para menores de 14 años/)).toBeInTheDocument();
    expect(
      screen.getByText('No vendemos tus datos, no hacemos perfiles y no mostramos publicidad.'),
    ).toBeInTheDocument();
  });
});
