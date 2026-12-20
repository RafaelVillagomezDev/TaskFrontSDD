# Tasks: Verificación del email y recuperación de la contraseña
Spec: `spec.md` (Implementada) · Plan: `plan.md` (Aprobado) · Fecha: 2026-12-20

- **Formato:** `- [ ] T### Descripción — archivo(s) (RF-xx)`.
- **Verificación de cada tarea con código:** `$DC exec web pnpm lint && $DC exec web pnpm typecheck && $DC exec web pnpm test`.
- **Al final:** E2E en los 6 proyectos contra TaskApiSDD con la funcionalidad 006 (T014, T015).

## Base

- [x] T001 Códigos `EMAIL_NOT_VERIFIED` e `INVALID_EMAIL_TOKEN` con sus mensajes — `src/shared/api/api-error.util.ts`, `src/shared/texts/errors.texts.ts` y test (RF-05, RF-15, RF-17)
- [x] T002 `Retry-After` hasta `ApiError.retryAfterSeconds` y `tooManyAttemptsMessage` — `src/shared/api/session-base-query.ts`, `src/shared/api/api-error.util.ts` (`apiErrorMessage`), `src/shared/api/api-form-error.util.ts`, `src/shared/texts/errors.texts.ts` y tests (RF-18, RF-19)
- [x] T003 Mutaciones `verifyEmail`, `resendVerification`, `forgotPassword` y `resetPassword` con CSRF previo a la sesión; tipos de las peticiones y acciones de Turnstile nuevas — `src/modules/auth/api/auth.api.ts`, `src/modules/auth/types/auth-request.types.ts`, `src/modules/auth/types/turnstile.types.ts` (RF-03, RF-07, RF-08, RF-13)
- [x] T004 Esquemas `request-link` y `reset-password` con sus mensajes — `src/modules/auth/schemas/request-link.schema.ts`, `src/modules/auth/schemas/reset-password.schema.ts`, `src/modules/auth/texts/auth.texts.ts` y tests (RF-22)
- [x] T005 Avisos del inicio de sesión como unión, estado `{ email }` de los enlaces, `useEndLocalSession` y `useLogout` sobre él — `src/modules/auth/hooks/login-notice.util.ts`, `link-email-state.util.ts`, `use-end-local-session.hook.ts`, `use-logout.hook.ts` y tests (RF-04, RF-10, RF-14, RF-20, RF-21)

## P1 — Páginas (HU-01 a HU-03)

- [x] T006 `useLinkToken`: lee `#token=` y quita el fragmento sin entrada nueva en el historial — `src/modules/auth/hooks/use-link-token.hook.ts` y test (RF-01, RF-12, RNF-01)
- [x] T007 `/verify-email`: `useVerifyEmail`, `InvalidLinkNotice` y la página — `use-verify-email.hook.ts`, `components/invalid-link-notice.component.tsx`, `pages/verify-email.page.tsx`, textos y tests (RF-01 a RF-06)
- [x] T008 `/resend-verification` y `/forgot-password`: `useRequestLinkForm(kind)`, `RequestLinkForm` y las dos páginas — `use-request-link-form.hook.ts`, `components/request-link-form.component.tsx`, `pages/resend-verification.page.tsx`, `pages/forgot-password.page.tsx`, textos y tests (RF-07 a RF-10)
- [x] T009 `/reset-password`: `useResetPasswordForm` y la página — `use-reset-password-form.hook.ts`, `pages/reset-password.page.tsx`, textos y tests (RF-12 a RF-15)
- [x] T010 Rutas: forgot y resend de invitado, verify y reset públicas; exportaciones del módulo — `src/shared/router/routes.constants.ts`, `src/shared/router/router.tsx`, `src/modules/auth/index.ts` y test del router (RF-11, RF-23)
- [x] T011 Inicio de sesión y registro: «¿Olvidaste tu contraseña?», `EMAIL_NOT_VERIFIED` con enlace de reenvío, aviso único del registro y avisos nuevos — `use-login-form.hook.ts`, `use-register-form.hook.ts`, `pages/login.page.tsx`, `pages/register.page.tsx`, textos y tests (RF-04, RF-14, RF-16, RF-17, RF-21)

## P2 — Bloqueo y cambio de contraseña (HU-04, HU-05)

- [x] T012 `TOO_MANY_ATTEMPTS` con minutos en el inicio de sesión, el cambio de contraseña y el borrado de la cuenta — `use-login-form.hook.ts`, `src/modules/account/hooks/account-form-error.util.ts`, `use-delete-account.hook.ts` y tests (RF-18, RF-19)
- [x] T013 Cambio de contraseña: cierre de la sesión local y aviso en el inicio de sesión — `src/modules/account/hooks/use-password-form.hook.ts`, `src/modules/account/texts/account.texts.ts` y test (RF-20)

## E2E y cierre

- [x] T014 Page objects y specs E2E de las 4 páginas; specs de inicio de sesión, registro, cuenta y campos actualizadas — `e2e/pages/email-link.po.ts`, `request-link.po.ts`, `login.po.ts`, `account.po.ts`, `e2e/specs/email-link.e2e.ts`, `request-link.e2e.ts`, `register.e2e.ts`, `account.e2e.ts`, `fields-auth.e2e.ts`, `fields-account.e2e.ts`, `turnstile.e2e.ts` (RF-01, RF-05 a RF-13, RF-15, RF-16, RF-20 a RF-23, RNF-01, RNF-02)
- [x] T015 Cierre: guía manual de los enlaces válidos, README, suite completa (Jest, E2E en Chromium y Firefox), quality gate, cada RF con su test y spec a *Implementada* — `quickstart.md`, `README.md`, `spec.md` (todos)

## Registro de cambios

- **2026-12-20** — Creación de las tareas T001 a T015 a partir del plan aprobado.
- **2026-12-20** — T001 a T014 hechas. Desviaciones del plan, sin cambio de comportamiento:
  - **T002:** no hay `too-many-attempts.util.ts`. `apiErrorMessage` (en `api-error.util.ts`) da el mensaje con minutos, y `showApiError` lo usa para el error general. Así lo heredan también el cambio de contraseña y el borrado de la cuenta.
  - **T007–T011:** dos piezas nuevas reutilizables. `TextLink` es el enlace de texto con 44 px en móvil, también usado por `AuthSwitch.Link`. `link-error.util.ts` dice qué errores invalidan el enlace.
  - **T009:** al restablecer, `useEndLocalSession` se llama siempre, haya sesión o no. Es lo mismo que pide RF-14, porque las cookies son del navegador.
  - **T013:** la ruta privada también redirige a `/login` al vaciarse la sesión, y su redirección pisaba el aviso. `sessionEnded` guarda ahora el aviso (`signedOutNotice`, como ya hacía `expired`), y la ruta protegida lo pasa en el estado de navegación. Hay test del router completo en `account.page.test.tsx`.
  - **T014:** cuatro specs agrupadas en dos: `email-link.e2e.ts` (`/verify-email` y `/reset-password`) y `request-link.e2e.ts` (los dos formularios, que comparten comportamiento; plan D-3).
- **2026-12-20** — T015, en parte. Hechos: `quickstart.md` (QS-F01 a QS-F05), README, Jest (1258), E2E en los 6 proyectos (1350) y quality gate en verde. Para pasar el gate, cada aviso del inicio de sesión va en `{ message }` (S2068) y el `navigate` de `useLinkToken` va dentro de una función async (S3735). Falta ejecutar la guía manual con emails reales y pasar la spec a *Implementada*.
- **2026-12-20** — Guía manual ejecutada con emails reales: QS-F01 a QS-F05 correctas (registro en `quickstart.md`). En QS-F03, la consola avisó de que un selector devolvía un objeto nuevo en cada llamada. Ahora es `selectSignedOutNotice`, que devuelve solo el aviso, y `useRouteAccess` monta el estado de navegación. Después: Jest (1258), lint, typecheck y E2E de la cuenta y los enlaces en verde. Solo falta pasar la spec a *Implementada*.
- **2026-12-20** — T015 hecha: spec → *Implementada*. 15 de 15 tareas.
