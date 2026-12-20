import { ROUTES } from '@shared/router/routes.constants';
import { Button } from '@shared/ui/button.component';
import { ErrorMessage } from '@shared/ui/error-message.component';
import { Input } from '@shared/ui/input.component';
import { Notice } from '@shared/ui/notice.component';
import { Text } from '@shared/ui/text.component';
import { useRequestLinkForm, type RequestLinkKind } from '../hooks/use-request-link-form.hook';
import { AUTH_TEXTS } from '../texts/auth.texts';
import { AuthSwitch } from './auth-switch.component';
import { TurnstileField } from './turnstile-field.component';

interface RequestLinkFormProps {
  kind: RequestLinkKind;
}

// Pedir otro enlace de verificación o de recuperación (spec 006 RF-07 a RF-09)
export function RequestLinkForm({ kind }: Readonly<RequestLinkFormProps>) {
  const { form, onSubmit, isSubmitting, sent, formError, turnstile, turnstileError } = useRequestLinkForm(kind);
  const texts = AUTH_TEXTS.requestLink[kind];
  return (
    <>
      <Text as="h1" variant="h3">
        {texts.title}
      </Text>
      {sent ? (
        <Notice>
          {texts.sent} {AUTH_TEXTS.links.expiresSoon}
        </Notice>
      ) : (
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <Text tone="muted">{texts.intro}</Text>
          <Input
            {...form.register('email')}
            label={AUTH_TEXTS.fields.email}
            type="email"
            autoComplete="email"
            errorText={form.formState.errors.email?.message}
          />
          <TurnstileField containerRef={turnstile.containerRef} errorText={turnstileError}>
            {turnstile.statusText}
          </TurnstileField>
          {formError !== undefined && <ErrorMessage message={formError} />}
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? AUTH_TEXTS.requestLink.submitting : AUTH_TEXTS.requestLink.submit}
          </Button>
        </form>
      )}
      <AuthSwitch>
        <AuthSwitch.Link to={ROUTES.login}>{AUTH_TEXTS.links.backToLogin}</AuthSwitch.Link>
      </AuthSwitch>
    </>
  );
}
