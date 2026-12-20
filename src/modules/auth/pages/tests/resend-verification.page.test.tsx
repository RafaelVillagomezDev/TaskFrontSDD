import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';

import { installFakeTurnstile } from '@test-utils/fake-turnstile';
import { freshStore } from '@test-utils/render-app';
import { ResendVerificationPage } from '../resend-verification.page';

// El comportamiento del formulario se prueba en request-link-form.component.test.tsx
describe('ResendVerificationPage', () => {
  it('RF-07 (006): pinta su formulario con la acción de Turnstile resend_verification', async () => {
    const turnstile = installFakeTurnstile({ autoSolve: true });
    render(
      <Provider store={freshStore()}>
        <MemoryRouter>
          <ResendVerificationPage />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Reenviar email de verificación' })).toBeInTheDocument();
    expect(await screen.findByText('Comprobación completada.')).toBeInTheDocument();
    expect(turnstile.lastOptions().action).toBe('resend_verification');
  });
});
