import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { useSingleSubmit } from '@shared/ui/use-single-submit.hook';
import { useEndLocalSession } from '@modules/auth';
import { useDeleteAccountMutation } from '../api/account.api';
import { deleteAccountSchema, type DeleteAccountValues } from '../schemas/delete-account.schema';
import { showPasswordFormError } from './account-form-error.util';

const DELETE_FIELDS: readonly (keyof DeleteAccountValues)[] = ['password'];

const EMPTY_VALUES: DeleteAccountValues = { password: '' };

// Borrar la cuenta (plan §5.8, RF-49): un diálogo avisa de lo que se elimina y pide la contraseña. Al acertar,
// cierra la sesión local como cerrar sesión (spec 004 RF-01, RF-04) y abre el inicio de sesión con el aviso de
// cuenta borrada (spec 007 RF-01)
export function useDeleteAccount() {
  const form = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: EMPTY_VALUES,
  });
  const [deleteAccount, { isLoading }] = useDeleteAccountMutation();
  const endLocalSession = useEndLocalSession();
  const [isOpen, setIsOpen] = useState(false);

  const submit = form.handleSubmit(async (values) => {
    const result = await deleteAccount(values);
    if (result.error === undefined) await endLocalSession('accountDeleted');
    else showPasswordFormError(form, result.error, 'password', DELETE_FIELDS);
  });

  return {
    form,
    isOpen,
    // Cada vez que se abre se empieza sin contraseña escrita
    onOpenChange: (open: boolean) => {
      if (open) form.reset(EMPTY_VALUES);
      setIsOpen(open);
    },
    isDeleting: isLoading || form.formState.isSubmitting,
    formError: form.formState.errors.root?.server?.message,
    onSubmit: useSingleSubmit(submit),
  };
}

export type AccountDeletion = ReturnType<typeof useDeleteAccount>;
