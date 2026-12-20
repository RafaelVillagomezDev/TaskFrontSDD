import { useState, type BaseSyntheticEvent } from 'react';
import { useNavigate } from 'react-router';

import { apiErrorMessage, toApiError } from '@shared/api/api-error.util';
import { ROUTES } from '@shared/router/routes.constants';
import { useSingleSubmit } from '@shared/ui/use-single-submit.hook';
import { useVerifyEmailMutation } from '../api/auth.api';
import { isInvalidLinkError } from './link-error.util';
import type { LoginState } from './login-notice.util';
import { useLinkToken } from './use-link-token.hook';

export type VerifyEmailStatus = 'ready' | 'invalid';

export interface VerifyEmail {
  status: VerifyEmailStatus;
  verify: (event?: BaseSyntheticEvent) => void;
  isSubmitting: boolean;
  // Error inesperado (sin conexión, API caída): el enlace aún puede valer, así que se puede reintentar
  formError: string | undefined;
}

// Verificación del email (spec 006 RF-02 a RF-06): no envía nada hasta que el usuario pulsa el botón, para que los
// escáneres de enlaces del correo no gasten el token. Con éxito, al inicio de sesión con el aviso de verificado
export function useVerifyEmail(): VerifyEmail {
  const token = useLinkToken();
  const navigate = useNavigate();
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [rejected, setRejected] = useState(false);
  const [formError, setFormError] = useState<string | undefined>(undefined);

  // Un solo envío a la vez: el segundo clic gastaría un token ya usado (RF-03)
  const verify = useSingleSubmit(async () => {
    if (token === null) return;
    setFormError(undefined);
    const result = await verifyEmail({ token });
    if (result.error === undefined) {
      const state: LoginState = { notice: 'verified' };
      await navigate(ROUTES.login, { replace: true, state });
      return;
    }
    const apiError = toApiError(result.error);
    if (isInvalidLinkError(apiError)) setRejected(true);
    else setFormError(apiErrorMessage(apiError));
  });

  return { status: token === null || rejected ? 'invalid' : 'ready', verify, isSubmitting: isLoading, formError };
}
