import type { ReactNode } from 'react';
import { Text } from '@shared/ui/text.component';
import { TextLink } from '@shared/ui/text-link.component';

interface AuthSwitchProps {
  to: string;
  children: ReactNode;
}

interface AuthSwitchRootProps {
  children: ReactNode;
}

// Pie de los formularios de acceso: pregunta y enlace a la otra pantalla. El enlace mide 44 px de alto en
// móvil, como cualquier elemento interactivo (CONSTITUTION.md VII.4)
function AuthSwitchRoot({ children }: Readonly<AuthSwitchRootProps>) {
  return (
    <Text variant="body-sm" tone="muted" className="flex flex-wrap items-center justify-center gap-x-1">
      {children}
    </Text>
  );
}

function AuthSwitchLink({ to, children }: Readonly<AuthSwitchProps>) {
  return <TextLink to={to}>{children}</TextLink>;
}

export const AuthSwitch = Object.assign(AuthSwitchRoot, { Link: AuthSwitchLink });
