import type { MouseEventHandler, ReactNode } from 'react';
import { Link } from 'react-router';

import { Button } from './button.component';

interface TextLinkProps {
  to: string;
  // Estado de navegación: el email ya escrito hacia los formularios de enlaces (spec 006 RF-10)
  state?: unknown;
  // Se ejecuta antes de navegar: el registro guarda lo escrito para recuperarlo al volver (spec 008 RF-02)
  onClick?: MouseEventHandler<HTMLAnchorElement> | undefined;
  children: ReactNode;
}

// Enlace de texto de las pantallas de acceso y de las páginas legales. Mide 44 px de alto en móvil, como cualquier
// elemento interactivo (CONSTITUTION.md VII.4)
export function TextLink({ to, state, onClick, children }: Readonly<TextLinkProps>) {
  return (
    <Button
      as={Link}
      to={to}
      state={state}
      onClick={onClick}
      variant="link"
      className="min-h-touch text-body-sm md:min-h-0"
    >
      {children}
    </Button>
  );
}
