import { useState, type BaseSyntheticEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormReturn } from 'react-hook-form';

import { toApiError } from '@shared/api/api-error.util';
import { showApiError } from '@shared/api/api-form-error.util';
import { useSingleSubmit } from '@shared/ui/use-single-submit.hook';
import { useResetPasswordMutation } from '../api/auth.api';
import { resetPasswordSchema, type ResetPasswordValues } from '../schemas/reset-password.schema';
import { isInvalidLinkError } from './link-error.util';
import { useEndLocalSession } from './use-end-local-session.hook';
import { useLinkToken } from './use-link-token.hook';

const RESET_FIELDS: readonly (keyof ResetPasswordValues)[] = ['newPassword'];

export type ResetPasswordStatus = 'ready' | 'invalid';

export interface ResetPasswordForm {
  status: ResetPasswordStatus;
  form: UseFormReturn<ResetPasswordValues>;
  onSubmit: (event?: BaseSyntheticEvent) => void;
  isSubmitting: boolean;
  formError: string | undefined;
}

// Restablecer la contraseña con el enlace del email (spec 006 RF-12 a RF-15). Con éxito, la API ya ha cerrado todas
// las sesiones de la cuenta: se cierra también la de este navegador, con el aviso a las demás pestañas, y se va al
// inicio de sesión (RF-14; plan 006, D-4)
export function useResetPasswordForm(): ResetPasswordForm {
  const token = useLinkToken();
  const endLocalSession = useEndLocalSession();
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '' },
  });
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [rejected, setRejected] = useState(false);

  const submit = form.handleSubmit(async ({ newPassword }) => {
    if (token === null) return;
    const result = await resetPassword({ token, newPassword });
    if (result.error === undefined) {
      await endLocalSession('passwordReset');
      return;
    }
    if (isInvalidLinkError(toApiError(result.error))) setRejected(true);
    else showApiError(form, result.error, RESET_FIELDS);
  });

  return {
    status: token === null || rejected ? 'invalid' : 'ready',
    form,
    // Un solo envío a la vez: el segundo gastaría un token ya usado (001 RF-19)
    onSubmit: useSingleSubmit(submit),
    isSubmitting: isLoading,
    formError: form.formState.errors.root?.server?.message,
  };
}
