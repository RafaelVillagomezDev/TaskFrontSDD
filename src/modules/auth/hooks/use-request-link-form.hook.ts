import { useState, type BaseSyntheticEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { useLocation } from 'react-router';

import { showApiError } from '@shared/api/api-form-error.util';
import { useSingleSubmit } from '@shared/ui/use-single-submit.hook';
import { useForgotPasswordMutation, useResendVerificationMutation } from '../api/auth.api';
import { requestLinkSchema, type RequestLinkValues } from '../schemas/request-link.schema';
import type { TurnstileAction } from '../types/turnstile.types';
import { linkEmail } from './link-email-state.util';
import { submitWithTurnstile, turnstileFieldError } from './submit-with-turnstile.util';
import { useTurnstile, type TurnstileWidget } from './use-turnstile.hook';

// Reenviar la verificación o recuperar la contraseña: solo cambian la ruta de la API, la acción de Turnstile y los
// textos (plan 006, D-3)
export type RequestLinkKind = 'resend' | 'forgot';

const TURNSTILE_ACTIONS: Record<RequestLinkKind, TurnstileAction> = {
  resend: 'resend_verification',
  forgot: 'forgot_password',
};

const REQUEST_LINK_FIELDS: readonly (keyof RequestLinkValues)[] = ['email'];

export interface RequestLinkForm {
  form: UseFormReturn<RequestLinkValues>;
  onSubmit: (event?: BaseSyntheticEvent) => void;
  isSubmitting: boolean;
  // La API respondió: se muestra el mensaje que no revela si el email tiene cuenta (RF-09)
  sent: boolean;
  formError: string | undefined;
  turnstile: TurnstileWidget;
  turnstileError: string | undefined;
}

// Formulario para pedir otro enlace (spec 006 RF-07 a RF-10): email prerrelleno desde el estado de navegación, solo
// se envía con el token de Turnstile (005 RF-03 a RF-08) y, con éxito, sustituye el formulario por el mensaje
export function useRequestLinkForm(kind: RequestLinkKind): RequestLinkForm {
  const location = useLocation();
  const form = useForm<RequestLinkValues>({
    resolver: zodResolver(requestLinkSchema),
    defaultValues: { email: linkEmail(location.state) },
  });
  const [resendVerification, resendState] = useResendVerificationMutation();
  const [forgotPassword, forgotState] = useForgotPasswordMutation();
  const send = kind === 'resend' ? resendVerification : forgotPassword;
  const turnstile = useTurnstile(TURNSTILE_ACTIONS[kind]);
  const [sent, setSent] = useState(false);

  const submit = form.handleSubmit(async (values) => {
    const result = await submitWithTurnstile(form, turnstile, (turnstileToken) => send({ ...values, turnstileToken }));
    if (result === undefined) return;
    if (result.error === undefined) setSent(true);
    else showApiError(form, result.error, REQUEST_LINK_FIELDS);
  });

  return {
    form,
    // Un solo envío a la vez (001 RF-19)
    onSubmit: useSingleSubmit(submit),
    isSubmitting: resendState.isLoading || forgotState.isLoading,
    sent,
    formError: form.formState.errors.root?.server?.message,
    turnstile,
    turnstileError: turnstileFieldError(turnstile, form.formState.errors.root?.turnstile),
  };
}
