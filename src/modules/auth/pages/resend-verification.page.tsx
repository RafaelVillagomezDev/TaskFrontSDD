import { AuthLayout } from '@shared/layout/auth-layout.layout';
import { RequestLinkForm } from '../components/request-link-form.component';

// Spec 006 RF-07 a RF-11: reenviar el email de verificación. Solo sin sesión: es una ruta de invitado
export function ResendVerificationPage() {
  return (
    <AuthLayout>
      <RequestLinkForm kind="resend" />
    </AuthLayout>
  );
}
