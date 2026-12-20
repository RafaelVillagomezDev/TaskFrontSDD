import { AuthLayout } from '@shared/layout/auth-layout.layout';
import { ROUTES } from '@shared/router/routes.constants';
import { Button } from '@shared/ui/button.component';
import { ErrorMessage } from '@shared/ui/error-message.component';
import { Input } from '@shared/ui/input.component';
import { Notice } from '@shared/ui/notice.component';
import { PasswordInput } from '@shared/ui/password-input.component';
import { Text } from '@shared/ui/text.component';
import { AuthSwitch } from '../components/auth-switch.component';
import { TextLink } from '../components/text-link.component';
import { TurnstileField } from '../components/turnstile-field.component';
import { useLoginForm } from '../hooks/use-login-form.hook';
import { AUTH_TEXTS } from '../texts/auth.texts';

// Inicio de sesión (RF-04, RF-07; spec 006 RF-16, RF-17, RF-21): avisos, enlaces a los formularios del email y
// errores en español
export function LoginPage() {
  const { form, onSubmit, isSubmitting, notice, formError, emailNotVerified, emailState, turnstile, turnstileError } =
    useLoginForm();
  const { errors } = form.formState;
  return (
    <AuthLayout>
      <Text as="h1" variant="h3">
        {AUTH_TEXTS.login.title}
      </Text>
      {notice !== null && (
        <Notice>
          {AUTH_TEXTS.login.notices[notice].message}
          {notice === 'registered' && (
            <>
              {' '}
              <TextLink to={ROUTES.resendVerification} state={emailState}>
                {AUTH_TEXTS.links.requestAnotherShort}
              </TextLink>
            </>
          )}
        </Notice>
      )}
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input
          {...form.register('email')}
          label={AUTH_TEXTS.fields.email}
          type="email"
          autoComplete="email"
          errorText={errors.email?.message}
        />
        <PasswordInput
          {...form.register('password')}
          label={AUTH_TEXTS.fields.password.label}
          autoComplete="current-password"
          errorText={errors.password?.message}
        />
        <div className="-mt-2 flex justify-end">
          <TextLink to={ROUTES.forgotPassword} state={emailState}>
            {AUTH_TEXTS.login.forgotPassword}
          </TextLink>
        </div>
        <TurnstileField containerRef={turnstile.containerRef} errorText={turnstileError}>
          {turnstile.statusText}
        </TurnstileField>
        {formError !== undefined && <ErrorMessage message={formError} />}
        {emailNotVerified && (
          <TextLink to={ROUTES.resendVerification} state={emailState}>
            {AUTH_TEXTS.links.requestAnother}
          </TextLink>
        )}
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? AUTH_TEXTS.login.submitting : AUTH_TEXTS.login.submit}
        </Button>
      </form>
      <AuthSwitch>
        {AUTH_TEXTS.login.noAccount}
        <AuthSwitch.Link to={ROUTES.register}>{AUTH_TEXTS.login.toRegister}</AuthSwitch.Link>
      </AuthSwitch>
    </AuthLayout>
  );
}
