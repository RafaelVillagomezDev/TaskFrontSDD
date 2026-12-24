import { errorMessage } from '@shared/api/api-error.util';
import { Notice } from '@shared/ui/notice.component';
import { TextLink } from '@shared/ui/text-link.component';
import { AUTH_TEXTS } from '../texts/auth.texts';

interface InvalidLinkNoticeProps {
  // Página en la que se pide otro enlace: reenviar la verificación o recuperar la contraseña
  to: string;
}

// Enlace del email que ya no sirve, con el acceso para pedir otro (spec 006 RF-05, RF-06, RF-12, RF-15)
export function InvalidLinkNotice({ to }: Readonly<InvalidLinkNoticeProps>) {
  return (
    <Notice>
      {errorMessage('INVALID_EMAIL_TOKEN')}{' '}
      <TextLink to={to}>{AUTH_TEXTS.links.requestAnother}</TextLink>
    </Notice>
  );
}
