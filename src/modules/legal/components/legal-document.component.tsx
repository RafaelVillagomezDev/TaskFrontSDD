import type { ReactNode } from 'react';

import { AuthLayout } from '@shared/layout/auth-layout.layout';
import { ROUTES } from '@shared/router/routes.constants';
import { Text } from '@shared/ui/text.component';
import { TextLink } from '@shared/ui/text-link.component';
import { LEGAL_UPDATED_AT } from '../constants/legal.constants';
import { LEGAL_TEXTS } from '../texts/legal.texts';
import type { LegalDocumentContent } from '../types/legal.types';
import { LegalLinks } from './legal-links.component';

interface LegalDocumentProps {
  content: LegalDocumentContent;
  // Contenido extra tras las secciones, como la lista de cookies de «Sobre Kompitu y cookies»
  children?: ReactNode;
}

// Página legal (spec 008 RF-04, RNF-02): título, fecha, secciones con h2, enlaces a las demás páginas y vuelta a
// Kompitu, que lleva al tablero o, sin sesión, al inicio de sesión (plan D-6). Reutiliza la tarjeta del acceso (D-2)
export function LegalDocument({ content, children }: Readonly<LegalDocumentProps>) {
  return (
    <AuthLayout>
      <header className="flex flex-col gap-1">
        <Text as="h1" variant="h3">
          {content.title}
        </Text>
        <Text variant="body-sm" tone="muted">
          {LEGAL_TEXTS.updatedAt} <time dateTime={LEGAL_UPDATED_AT.iso}>{LEGAL_UPDATED_AT.label}</time>
        </Text>
      </header>
      {content.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-2">
          <Text as="h2" variant="h4">
            {section.heading}
          </Text>
          {section.paragraphs.map((paragraph) => (
            <Text key={paragraph}>{paragraph}</Text>
          ))}
        </section>
      ))}
      {children}
      <LegalLinks />
      <div className="flex justify-center">
        <TextLink to={ROUTES.board}>{LEGAL_TEXTS.links.back}</TextLink>
      </div>
    </AuthLayout>
  );
}
