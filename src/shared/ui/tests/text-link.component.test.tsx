import { jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

import { TextLink } from '../text-link.component';

function Destination() {
  const location = useLocation();
  return <output>{JSON.stringify(location.state)}</output>;
}

describe('TextLink', () => {
  it('RF-10 (006): enlaza con el estado de navegación y mide 44 px de alto en móvil', async () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route
            path="/"
            element={
              <TextLink to="/forgot-password" state={{ email: 'ana@example.com' }}>
                ¿Olvidaste tu contraseña?
              </TextLink>
            }
          />
          <Route path="/forgot-password" element={<Destination />} />
        </Routes>
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: '¿Olvidaste tu contraseña?' });
    expect(link).toHaveAttribute('href', '/forgot-password');
    expect(link.className).toContain('min-h-touch');
    await userEvent.setup().click(link);
    expect(await screen.findByRole('status')).toHaveTextContent('{"email":"ana@example.com"}');
  });

  it('RF-02 (008): un onClick que cancela el clic impide la navegación', async () => {
    const onClick = jest.fn((event: { preventDefault: () => void }) => {
      event.preventDefault();
    });
    render(
      <MemoryRouter>
        <Routes>
          <Route
            path="/"
            element={
              <TextLink to="/privacy" onClick={onClick}>
                Política de privacidad
              </TextLink>
            }
          />
          <Route path="/privacy" element={<Destination />} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.setup().click(screen.getByRole('link', { name: 'Política de privacidad' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
