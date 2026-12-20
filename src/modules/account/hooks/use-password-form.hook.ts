import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { useEndLocalSession } from '@modules/auth';
import { useSingleSubmit } from '@shared/ui/use-single-submit.hook';
import { useChangePasswordMutation } from '../api/account.api';
import { passwordSchema, type PasswordValues } from '../schemas/password.schema';
import { showPasswordFormError } from './account-form-error.util';

const PASSWORD_FIELDS: readonly (keyof PasswordValues)[] = ['currentPassword', 'newPassword'];

const EMPTY_VALUES: PasswordValues = { currentPassword: '', newPassword: '' };

// Cambiar contraseña (plan §5.8, RF-48; spec 006 RF-20): al acertar, la API cierra todas las sesiones de la cuenta,
// también esta (API-006 RF-21), así que se cierra la sesión local y se va al inicio de sesión con el aviso de
// contraseña cambiada; una contraseña actual incorrecta se marca en su campo
export function usePasswordForm() {
  const form = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema), defaultValues: EMPTY_VALUES });
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const endLocalSession = useEndLocalSession();

  const submit = form.handleSubmit(async (values) => {
    const result = await changePassword(values);
    if (result.error === undefined) await endLocalSession('passwordChanged');
    else showPasswordFormError(form, result.error, 'currentPassword', PASSWORD_FIELDS);
  });

  return {
    form,
    isSubmitting: isLoading || form.formState.isSubmitting,
    formError: form.formState.errors.root?.server?.message,
    // Un solo envío a la vez (RF-19): un segundo intento fallido contaría para el bloqueo
    onSubmit: useSingleSubmit(submit),
  };
}

export type PasswordForm = ReturnType<typeof usePasswordForm>;
