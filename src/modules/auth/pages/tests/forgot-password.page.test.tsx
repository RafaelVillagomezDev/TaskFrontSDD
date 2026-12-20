import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';

import { installFakeTurnstile } from '@test-utils/fake-turnstile';
import { freshStore } from '@test-utils/render-app';
import { ForgotPasswordPage } from '../forgot-password.page';

// El comportamiento del formulario se prueba en request-link-form.component.test.tsx
describe('ForgotPasswordPage', () => {
  it('RF-07 (006): pinta su formulario con la acción de Turnstile forgot_password', async () => {
    const turnstile = installFakeTurnstile({ autoSolve: true });
    render(
      <Provider store={freshStore()}>
        <MemoryRouter>
          <ForgotPasswordPage />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Recuperar contraseña' })).toBeInTheDocument();
    expect(await screen.findByText('Comprobación completada.')).toBeInTheDocument();
    expect(turnstile.lastOptions().action).toBe('forgot_password');
  });
});
