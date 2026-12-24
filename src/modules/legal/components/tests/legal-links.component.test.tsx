import { jest } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import { LegalLinks } from '../legal-links.component';

describe('LegalLinks', () => {
  it('RF-01, RF-04: enlaza a las tres páginas legales', () => {
    render(
      <MemoryRouter>
        <LegalLinks />
      </MemoryRouter>,
    );
    const nav = screen.getByRole('navigation', { name: 'Páginas legales' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Condiciones de uso', '/terms'],
      ['Política de privacidad', '/privacy'],
      ['Sobre Kompitu y cookies', '/about'],
    ]);
  });

  it('RF-02: avisa del clic antes de navegar', async () => {
    const onClick = jest.fn();
    render(
      <MemoryRouter>
        <LegalLinks onClick={onClick} />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole('link', { name: 'Política de privacidad' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
