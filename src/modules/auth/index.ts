// API pública del módulo auth: lo único que otros módulos y shared/ pueden importar (CONSTITUTION.md VI.4)
export {
  authReducer,
  csrfTokenSet,
  sessionCheckFailed,
  sessionEnded,
  sessionExpired,
  sessionStarted,
  userUpdated,
} from './store/auth.slice';
export type { AuthState, AuthStatus } from './store/auth.slice';
export {
  selectAuthStatus,
  selectCsrfToken,
  selectCurrentUser,
  selectIsAuthenticated,
  selectSessionExpired,
  selectSignedOut,
  selectSignedOutNotice,
  selectUserDisplayName,
} from './store/auth.selectors';
export { userSchema, type User } from './schemas/user.schema';
export { sessionSchema, type Session } from './schemas/user.schema';
export { authApi, useMeQuery } from './api/auth.api';
export { LoginPage } from './pages/login.page';
export { RegisterPage } from './pages/register.page';
// Enlaces del email (spec 006)
export { VerifyEmailPage } from './pages/verify-email.page';
export { ResetPasswordPage } from './pages/reset-password.page';
export { ForgotPasswordPage } from './pages/forgot-password.page';
export { ResendVerificationPage } from './pages/resend-verification.page';
// Cierre de la sesión local tras cambiar la contraseña (spec 006 RF-20)
export { useEndLocalSession } from './hooks/use-end-local-session.hook';
export { LogoutButton } from './components/logout-button.component';
// Tipos de Turnstile para el doble de los tests (jest/fake-turnstile.ts, spec 005)
export type { TurnstileApi, TurnstileRenderOptions } from './types/turnstile.types';
