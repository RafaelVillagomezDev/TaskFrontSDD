import type { BaseSyntheticEvent, MouseEventHandler } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';

import { errorMessage, toApiError } from '@shared/api/api-error.util';
import { showApiError } from '@shared/api/api-form-error.util';
import { ROUTES } from '@shared/router/routes.constants';
import { useSingleSubmit } from '@shared/ui/use-single-submit.hook';
import { useRegisterMutation } from '../api/auth.api';
import { registerSchema, type RegisterValues } from '../schemas/register.schema';
import type { LoginState } from './login-notice.util';
import { opensInSameTab, registerDraft, type RegisterDraft } from './register-draft.util';
import { submitWithTurnstile, turnstileFieldError } from './submit-with-turnstile.util';
import { useTurnstile, type TurnstileWidget } from './use-turnstile.hook';

const REGISTER_FIELDS: readonly (keyof RegisterValues)[] = ['email', 'password', 'name'];

export interface RegisterForm {
  form: UseFormReturn<RegisterValues>;
  onSubmit: (event?: BaseSyntheticEvent) => void;
  isSubmitting: boolean;
  formError: string | undefined;
  // Widget de Turnstile y su mensaje (spec 005)
  turnstile: TurnstileWidget;
  turnstileError: string | undefined;
  // Enlaces legales: guardan el email y el nombre antes de salir (spec 008 RF-02)
  onLegalLinkClick: MouseEventHandler<HTMLAnchorElement>;
}

// Formulario de registro (RF-01 a RF-03): al crear la cuenta lleva al inicio de sesión con el email ya escrito
// y el aviso de cuenta creada; los errores de la API van bajo su campo sin borrar el resto. Solo se envía con el
// token de Turnstile, que se renueva tras cada intento (spec 005 RF-03, RF-05, RF-07)
export function useRegisterForm(): RegisterForm {
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { ...registerDraft(location.state), password: '' },
  });
  const [register, { isLoading }] = useRegisterMutation();
  const turnstile = useTurnstile('register');

  const submit = form.handleSubmit(async (values) => {
    const result = await submitWithTurnstile(form, turnstile, (turnstileToken) =>
      register({ ...values, turnstileToken }),
    );
    if (result === undefined) return;
    if (result.error === undefined) {
      const state: LoginState = { notice: 'registered', email: result.data.email };
      await navigate(ROUTES.login, { state });
      return;
    }
    const { code } = toApiError(result.error);
    if (code === 'EMAIL_ALREADY_REGISTERED') {
      form.setError('email', { message: errorMessage(code) }, { shouldFocus: true });
      return;
    }
    showApiError(form, result.error, REGISTER_FIELDS);
  });

  // Un solo envío a la vez: un doble clic no repite la petición (RF-19)
  const onSubmit = useSingleSubmit(submit);

  // Antes de abrir una página legal, la entrada actual del historial guarda lo escrito, así al volver atrás el
  // formulario lo recupera (spec 008 RF-02; plan D-5). Las dos navegaciones van en orden para que la segunda no
  // interrumpa a la primera
  const onLegalLinkClick: MouseEventHandler<HTMLAnchorElement> = (event) => {
    if (!opensInSameTab(event)) return;
    event.preventDefault();
    const { email, name } = form.getValues();
    const draft: RegisterDraft = { email, name: name ?? '' };
    const to = event.currentTarget.pathname;
    const leave = async () => {
      await navigate(location.pathname, { replace: true, state: draft });
      await navigate(to);
    };
    void leave();
  };

  return {
    form,
    onSubmit,
    isSubmitting: isLoading,
    formError: form.formState.errors.root?.server?.message,
    turnstile,
    turnstileError: turnstileFieldError(turnstile, form.formState.errors.root?.turnstile),
    onLegalLinkClick,
  };
}
