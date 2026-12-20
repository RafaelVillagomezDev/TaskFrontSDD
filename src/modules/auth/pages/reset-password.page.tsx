import { AuthLayout } from '@shared/layout/auth-layout.layout';
import { ROUTES } from '@shared/router/routes.constants';
import { Button } from '@shared/ui/button.component';
import { ErrorMessage } from '@shared/ui/error-message.component';
import { PasswordInput } from '@shared/ui/password-input.component';
import { Text } from '@shared/ui/text.component';
import { AuthSwitch } from '../components/auth-switch.component';
import { InvalidLinkNotice } from '../components/invalid-link-notice.component';
import { useResetPasswordForm } from '../hooks/use-reset-password-form.hook';
import { AUTH_TEXTS } from '../texts/auth.texts';

// Página del enlace de recuperación (spec 006 RF-12 a RF-15): contraseña nueva o enlace no válido
export function ResetPasswordPage() {
  const { status, form, onSubmit, isSubmitting, formError } = useResetPasswordForm();
  return (
    <AuthLayout>
      <Text as="h1" variant="h3">
        {AUTH_TEXTS.resetPassword.title}
      </Text>
      {status === 'invalid' ? (
        <InvalidLinkNotice to={ROUTES.forgotPassword} />
      ) : (
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <PasswordInput
            {...form.register('newPassword')}
            label={AUTH_TEXTS.fields.newPassword.label}
            autoComplete="new-password"
            helperText={AUTH_TEXTS.fields.password.help}
            errorText={form.formState.errors.newPassword?.message}
          />
          {formError !== undefined && <ErrorMessage message={formError} />}
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? AUTH_TEXTS.resetPassword.submitting : AUTH_TEXTS.resetPassword.submit}
          </Button>
        </form>
      )}
      <AuthSwitch>
        <AuthSwitch.Link to={ROUTES.login}>{AUTH_TEXTS.links.backToLogin}</AuthSwitch.Link>
      </AuthSwitch>
    </AuthLayout>
  );
}
