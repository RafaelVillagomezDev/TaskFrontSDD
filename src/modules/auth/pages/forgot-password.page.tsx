import { AuthLayout } from '@shared/layout/auth-layout.layout';
import { RequestLinkForm } from '../components/request-link-form.component';

// Spec 006 RF-07 a RF-11: recuperar la contraseña. Solo sin sesión: es una ruta de invitado
export function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <RequestLinkForm kind="forgot" />
    </AuthLayout>
  );
}
