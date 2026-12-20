import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { InvalidLinkNotice } from '../invalid-link-notice.component';

describe('InvalidLinkNotice', () => {
  it('RF-05, RF-12 (006): anuncia el enlace no válido con el acceso para pedir otro', () => {
    render(
      <MemoryRouter>
        <InvalidLinkNotice to="/forgot-password" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('El enlace no es válido o ha caducado. Pedir otro enlace');
    expect(screen.getByRole('link', { name: 'Pedir otro enlace' })).toHaveAttribute('href', '/forgot-password');
  });
});
