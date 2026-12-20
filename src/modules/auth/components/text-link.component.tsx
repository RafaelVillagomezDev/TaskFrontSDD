import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Button } from '@shared/ui/button.component';

interface TextLinkProps {
  to: string;
  // Estado de navegación: el email ya escrito hacia los formularios de enlaces (spec 006 RF-10)
  state?: unknown;
  children: ReactNode;
}

// Enlace de texto de las pantallas de acceso. Mide 44 px de alto en móvil, como cualquier elemento interactivo
// (CONSTITUTION.md VII.4)
export function TextLink({ to, state, children }: Readonly<TextLinkProps>) {
  return (
    <Button as={Link} to={to} state={state} variant="link" className="min-h-touch text-body-sm md:min-h-0">
      {children}
    </Button>
  );
}
