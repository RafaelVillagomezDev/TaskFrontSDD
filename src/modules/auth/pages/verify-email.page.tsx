import { AuthLayout } from '@shared/layout/auth-layout.layout';
import { ROUTES } from '@shared/router/routes.constants';
import { Button } from '@shared/ui/button.component';
import { ErrorMessage } from '@shared/ui/error-message.component';
import { Text } from '@shared/ui/text.component';
import { AuthSwitch } from '../components/auth-switch.component';
import { InvalidLinkNotice } from '../components/invalid-link-notice.component';
import { useVerifyEmail } from '../hooks/use-verify-email.hook';
import { AUTH_TEXTS } from '../texts/auth.texts';

// Página del enlace de verificación (spec 006 RF-01 a RF-06): botón «Verificar email» o enlace no válido
export function VerifyEmailPage() {
  const { status, verify, isSubmitting, formError } = useVerifyEmail();
  return (
    <AuthLayout>
      <Text as="h1" variant="h3">
        {AUTH_TEXTS.verifyEmail.title}
      </Text>
      {status === 'invalid' ? (
        <InvalidLinkNotice to={ROUTES.resendVerification} />
      ) : (
        <>
          <Text tone="muted">{AUTH_TEXTS.verifyEmail.intro}</Text>
          {formError !== undefined && <ErrorMessage message={formError} />}
          <Button type="button" size="lg" disabled={isSubmitting} onClick={verify} className="w-full">
            {isSubmitting ? AUTH_TEXTS.verifyEmail.submitting : AUTH_TEXTS.verifyEmail.submit}
          </Button>
        </>
      )}
      <AuthSwitch>
        <AuthSwitch.Link to={ROUTES.login}>{AUTH_TEXTS.links.backToLogin}</AuthSwitch.Link>
      </AuthSwitch>
    </AuthLayout>
  );
}
