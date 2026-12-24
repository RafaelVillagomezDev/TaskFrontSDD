import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { LegalDocument } from '../legal-document.component';

const CONTENT = {
  title: 'Documento',
  sections: [
    { heading: 'Primera', paragraphs: ['Uno.', 'Dos.'] },
    { heading: 'Segunda', paragraphs: ['Tres.'] },
  ],
};

describe('LegalDocument', () => {
  it('RF-04, RNF-02: título h1, fecha de actualización, secciones h2, contenido extra, enlaces legales y vuelta', () => {
    render(
      <MemoryRouter>
        <LegalDocument content={CONTENT}>
          <p>Extra</p>
        </LegalDocument>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Documento' })).toBeInTheDocument();
    expect(screen.getByText('24 de diciembre de 2026')).toHaveAttribute('dateTime', '2026-12-24');
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Primera',
      'Segunda',
    ]);
    expect(screen.getByText('Dos.')).toBeInTheDocument();
    expect(screen.getByText('Extra')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Páginas legales' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver a Kompitu' })).toHaveAttribute('href', '/');
  });
});
