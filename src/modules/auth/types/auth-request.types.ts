import type { LoginValues } from '../schemas/login.schema';
import type { RegisterValues } from '../schemas/register.schema';
import type { RequestLinkValues } from '../schemas/request-link.schema';
import type { ResetPasswordValues } from '../schemas/reset-password.schema';

// Cuerpos de POST /auth/login y POST /auth/register: los valores del formulario más el token de Turnstile, que
// no forma parte del formulario (API-005 RF-01; spec 005 RF-07, plan D-5)
export type LoginRequest = LoginValues & { turnstileToken: string };
export type RegisterRequest = RegisterValues & { turnstileToken: string };

// Cuerpos de las rutas de la spec 006: el token del enlace (API-006 RF-28) y el email con su token de Turnstile
export interface VerifyEmailRequest {
  token: string;
}
export type RequestLinkRequest = RequestLinkValues & { turnstileToken: string };
export type ResetPasswordRequest = ResetPasswordValues & { token: string };
