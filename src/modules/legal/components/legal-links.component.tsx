import type { MouseEventHandler } from 'react';

import { ROUTES } from '@shared/router/routes.constants';
import { TextLink } from '@shared/ui/text-link.component';
import { LEGAL_TEXTS } from '../texts/legal.texts';

const { links } = LEGAL_TEXTS;

const LEGAL_LINKS: readonly { to: string; label: string }[] = [
  { to: ROUTES.terms, label: links.terms },
  { to: ROUTES.privacy, label: links.privacy },
  { to: ROUTES.about, label: links.about },
];

interface LegalLinksProps {
  // Antes de navegar: el registro guarda lo escrito para recuperarlo al volver (spec 008 RF-02)
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

// Enlaces a las tres páginas legales, fuera de la frase para medir 44 px en móvil (spec 008 RF-01, RF-04; plan D-4)
export function LegalLinks({ onClick }: Readonly<LegalLinksProps>) {
  return (
    <nav aria-label={links.label}>
      <ul className="flex flex-wrap items-center justify-center gap-x-4">
        {LEGAL_LINKS.map((link) => (
          <li key={link.to}>
            <TextLink to={link.to} onClick={onClick}>
              {link.label}
            </TextLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
