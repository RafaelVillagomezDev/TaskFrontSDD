# Plan: Verificación del email y recuperación de la contraseña
Spec: `sdd/006-email-verification-password-reset/spec.md` (Implementada) · Estado: Aprobado · Fecha: 2026-12-20

Los RF, RNF, CE y S de este plan son los de la spec 006. Los de otras funcionalidades se citan como «001 RF-xx», «004 RF-xx» y «005 RF-xx» y, los de la API, como «API-002 RF-xx» y «API-006 RF-xx». Las decisiones se numeran D-1, D-2… y los riesgos R-1, R-2…

## 1. Resumen técnico

**Sin dependencias nuevas, sin Context y sin cambios en la CSP.** Todo cabe en el módulo `auth`, más un ajuste en `account` y en `src/shared/api/`.

**Tres bloques:**
- **Base (compartida):**
  - Dos códigos de error nuevos (`EMAIL_NOT_VERIFIED`, `INVALID_EMAIL_TOKEN`).
  - El segundo de `Retry-After` llega hasta `ApiError` (D-2).
  - Cuatro mutaciones nuevas con el `withPreSessionCsrf` que ya existe.
  - Dos esquemas Zod nuevos.
  - Los avisos del inicio de sesión pasan a una unión.
  - Un hook `useEndLocalSession`, sacado de `useLogout`, que cierra la sesión local sin llamar a la API (D-4).
- **P1, páginas (HU-01 a HU-03):**
  - `/verify-email` y `/reset-password` leen el token del fragmento con `useLinkToken` (D-1).
  - `/resend-verification` y `/forgot-password` comparten un formulario y un hook parametrizados (D-3).
  - El inicio de sesión y el registro ganan sus enlaces y avisos.
- **P2, bloqueo y cambio de contraseña (HU-04, HU-05):**
  - `tooManyAttemptsMessage` en los tres sitios que hoy muestran «15 minutos».
  - `usePasswordForm` cierra la sesión local y lleva al inicio de sesión.

## 2. Comprobación constitucional

**Excepciones usadas:** ninguna.

| Principio | Cómo lo cumple este plan | Estado |
| :--- | :--- | :--- |
| **I. Stack cerrado y entorno** | Sin dependencias nuevas. Todo se ejecuta en Docker. | ✅ |
| **II. Spec-anchored** | Spec 006 aprobada; modifica 001 RF-01, RF-05 y RF-39 desde su propia spec, como hizo la 005 con 004 RF-12. Cada tarea cita sus RF y cada RF tiene su test (sección 8). | ✅ |
| **III. Clarificar antes de asumir** | Sin marcas abiertas. El contrato sale de la sección *Contrato de la API* de API-006. La cabecera expuesta por CORS se añadió a la API con la enmienda de API-006 RF-37 (R-1). | ✅ |
| **IV. Calidad: tipado y tests** | Sin `any` ni aserciones: el token, el estado de navegación y `Retry-After` se validan con Zod. Test por cada hook, util, esquema y página; `useLinkToken` con StrictMode y desmontaje. E2E de cada input nuevo (RF-22) en los 6 proyectos, contra la API real. | ✅ |
| **V. Datos, estado y seguridad** | Las respuestas de la API viven en RTK Query; el token del enlace solo vive en el estado de un hook, no en Redux ni en el navegador (RNF-01). Formularios con React Hook Form + Zod. Sin Context ni `dangerouslySetInnerHTML`. | ✅ |
| **VI. Separación de responsabilidades** | Páginas y componentes sin estado: todo en hooks (`useLinkToken`, `useVerifyEmail`, `useRequestLinkForm`, `useResetPasswordForm`, `useEndLocalSession`). Ningún efecto pide datos a la API: la verificación espera al clic (RF-02). `account` importa `useEndLocalSession` desde `@modules/auth`. Un solo formulario para los dos enlaces (D-3). | ✅ |
| **VII. Diseño y accesibilidad** | Reutiliza `AuthLayout`, `Field`, `Input`, `PasswordInput`, `Button`, `Notice`, `Text` y `TurnstileField`, sin tokens nuevos. Resultados en `<output>`, foco en el mensaje tras enviar, objetivos de 44 px y comprobación responsive en las 4 páginas (RNF-02). | ✅ |

## 3. Estructura de archivos

### 3.1 Aplicación

| Archivo | Acción | Qué |
| :--- | :--- | :--- |
| `src/shared/api/api-error.util.ts` | Modifica | Códigos `EMAIL_NOT_VERIFIED` e `INVALID_EMAIL_TOKEN`; `retryAfterSeconds?: number` en `ApiError`, leído de `data.retryAfter` (D-2). |
| `src/shared/api/session-base-query.ts` | Modifica | En un `429`, copia `Retry-After` de `meta.response` a `error.data.retryAfter` (D-2). |
| `src/shared/texts/errors.texts.ts` | Modifica | Mensajes de los dos códigos y textos del bloqueo con y sin minutos. |
| `src/shared/api/too-many-attempts.util.ts` | Nuevo | `tooManyAttemptsMessage(seconds?)`: minutos hacia arriba, «1 minuto» en singular, texto genérico si falta (RF-18, RF-19). |
| `src/shared/router/routes.constants.ts` | Modifica | `verifyEmail`, `resetPassword`, `forgotPassword`, `resendVerification`. |
| `src/shared/router/router.tsx` | Modifica | `forgot` y `resend` en el grupo `guest`; `verify` y `reset` en un grupo sin `ProtectedRoute` (RF-11, RF-23). |
| `src/modules/auth/api/auth.api.ts` | Modifica | `verifyEmail`, `resendVerification`, `forgotPassword`, `resetPassword` (`z.null()`). |
| `src/modules/auth/types/auth-request.types.ts` | Modifica | Cuerpos de las cuatro peticiones. |
| `src/modules/auth/types/turnstile.types.ts` | Modifica | Acciones `resend_verification` y `forgot_password`. |
| `src/modules/auth/schemas/request-link.schema.ts` | Nuevo | Email: obligatorio, formato, máximo 254, con `auth-fields.schema.ts` (RF-22). |
| `src/modules/auth/schemas/reset-password.schema.ts` | Nuevo | `newPassword`: obligatoria, 12–128, sin recortar (RF-22). |
| `src/modules/auth/hooks/login-notice.util.ts` | Modifica | Estado de navegación `{ notice, email? }` con `notice` en `registered`, `verified`, `passwordReset`, `passwordChanged`; `expired` sigue en la URL (D-5). |
| `src/modules/auth/hooks/link-email-state.util.ts` | Nuevo | Estado de navegación `{ email }` hacia `/resend-verification` y `/forgot-password`, validado con Zod (RF-10). |
| `src/modules/auth/hooks/use-end-local-session.hook.ts` | Nuevo | `sessionEnded` + `announceSessionEnd('signedOut')` + navegar al inicio de sesión con aviso; `useLogout` pasa a usarlo (D-4). |
| `src/modules/auth/hooks/use-link-token.hook.ts` | Nuevo | Lee `#token=` una vez y quita el fragmento (D-1). |
| `src/modules/auth/hooks/use-verify-email.hook.ts` | Nuevo | Estado `ready` / `invalid`, envío único, navegación al éxito (RF-02 a RF-06). |
| `src/modules/auth/hooks/use-request-link-form.hook.ts` | Nuevo | `useRequestLinkForm(kind)` con `kind` en `'resend' \| 'forgot'`: formulario, Turnstile, envío y estado `sent` (RF-07 a RF-10). |
| `src/modules/auth/hooks/use-reset-password-form.hook.ts` | Nuevo | Formulario, envío, `invalid`, cierre de la sesión local al éxito (RF-12 a RF-15). |
| `src/modules/auth/hooks/use-login-form.hook.ts` | Modifica | `EMAIL_NOT_VERIFIED` con enlace; `TOO_MANY_ATTEMPTS` con minutos; email para «¿Olvidaste tu contraseña?» (RF-16 a RF-18). |
| `src/modules/auth/hooks/use-register-form.hook.ts` | Modifica | Aviso `registered` con el email (RF-21). |
| `src/modules/auth/components/request-link-form.component.tsx` | Nuevo | Vista del formulario de pedir enlace y de su mensaje de enviado. |
| `src/modules/auth/components/invalid-link-notice.component.tsx` | Nuevo | «El enlace no es válido o ha caducado.» + «Pedir otro enlace» a la ruta recibida (RF-05, RF-12). |
| `src/modules/auth/pages/verify-email.page.tsx` | Nuevo | RF-01 a RF-06. |
| `src/modules/auth/pages/reset-password.page.tsx` | Nuevo | RF-12 a RF-15. |
| `src/modules/auth/pages/forgot-password.page.tsx`, `resend-verification.page.tsx` | Nuevos | Montan `RequestLinkForm` con su `kind`. |
| `src/modules/auth/pages/login.page.tsx`, `register.page.tsx` | Modifica | Enlaces de RF-16, RF-17 y RF-21 y avisos nuevos. |
| `src/modules/auth/texts/auth.texts.ts` | Modifica | Todos los textos nuevos de la spec. |
| `src/modules/auth/index.ts` | Modifica | Exporta las 4 páginas y `useEndLocalSession`. |
| `src/modules/account/hooks/use-password-form.hook.ts` | Modifica | Éxito → `useEndLocalSession('passwordChanged')`; se quita el aviso de 001 RF-39 (RF-20). |
| `src/modules/account/hooks/account-form-error.util.ts`, `use-delete-account.hook.ts` | Modifica | `TOO_MANY_ATTEMPTS` con `tooManyAttemptsMessage` (RF-18, RF-19). |
| `src/modules/account/texts/account.texts.ts` | Modifica | Quita el texto de «las demás sesiones se han cerrado». |

### 3.2 E2E

| Archivo | Acción | Qué |
| :--- | :--- | :--- |
| `e2e/pages/forgot-password.po.ts`, `resend-verification.po.ts`, `reset-password.po.ts`, `verify-email.po.ts` | Nuevos | Page objects con `getByRole` / `getByLabel`. |
| `e2e/specs/forgot-password.e2e.ts`, `resend-verification.e2e.ts` | Nuevos | Email válido → mensaje genérico; cada regla Zod; teclado; email prerrelleno desde el inicio de sesión o el registro; redirección al tablero con sesión. |
| `e2e/specs/reset-password.e2e.ts` | Nuevo | Sin token; token inventado → enlace no válido; cada regla de la contraseña nueva; teclado; el fragmento desaparece de la URL; abre con sesión. |
| `e2e/specs/verify-email.e2e.ts` | Nuevo | Sin token; token inventado → enlace no válido tras pulsar; 0 peticiones a `/auth/verify-email` sin pulsar; el fragmento desaparece; abre con sesión. |
| `e2e/specs/login.e2e.ts`, `register.e2e.ts`, `account.e2e.ts`, `fields-auth.e2e.ts` | Modifica | Enlace «¿Olvidaste tu contraseña?», aviso nuevo del registro y cambio de contraseña hasta el inicio de sesión. |

### 3.3 Documentación

- `sdd/006-email-verification-password-reset/quickstart.md` (nuevo): guía manual de los dos enlaces válidos (S-03).
- `README.md`: rutas nuevas, guía manual y estado.

## 4. Lógica principal

### 4.1 `useLinkToken()` (RF-01, RF-12, RNF-01, D-1)
1. En el primer render, `useState(() => parseToken(location.hash))`: `#token=<valor>` con `URLSearchParams` sobre el fragmento; vacío o ausente → `null`.
2. Un efecto sin trabajo asíncrono: si `location.hash` no está vacío, `navigate({ pathname, search }, { replace: true, state })` sin fragmento. No registra nada, así que no necesita limpieza. En StrictMode el estado inicial se conserva entre montajes.
3. Devuelve `string | null`. El token no sale del hook salvo hacia la mutación.

### 4.2 `useVerifyEmail()` (RF-02 a RF-06)
- `token === null` → `status: 'invalid'`.
- `verify()` con `useSingleSubmit`: `verifyEmail({ token })`; éxito → `navigate(login, { state: { notice: 'verified' }, replace: true })`; `INVALID_EMAIL_TOKEN` o `VALIDATION_ERROR` en `token` → `status: 'invalid'`; otro error → mensaje de `errorMessage(code)` (001 RF-44).

### 4.3 `useRequestLinkForm(kind)` (RF-07 a RF-10)
- Config por `kind` (`'resend' | 'forgot'`): mutación, acción de Turnstile y textos.
- Valor inicial del email: `linkEmailState(location.state)`.
- Envío con `submitWithTurnstile`, como el inicio de sesión. Éxito → `status: 'sent'` y foco en el mensaje. Errores: Turnstile con `turnstileErrorMessage`; `VALIDATION_ERROR` del email bajo el campo; el resto, como error general.

### 4.4 `useResetPasswordForm()` (RF-12 a RF-15)
- `token === null` → `status: 'invalid'`.
- Envío `{ token, newPassword }`. Éxito → si `status === 'authenticated'`, `endLocalSession('passwordReset')`; si no, navegar al inicio de sesión con ese aviso. `INVALID_EMAIL_TOKEN` o `VALIDATION_ERROR` en `token` → `invalid`; en `newPassword` → error bajo el campo.

### 4.5 `useEndLocalSession()` (RF-14, RF-20, D-4)
- Devuelve `(notice) => void`: `dispatch(sessionEnded())`, `announceSessionEnd('signedOut')` y `navigate(login, { replace: true, state: { notice } })`.
- `useLogout` lo reutiliza después de llamar a `/auth/logout`, con `notice` vacío. El comportamiento del cierre de sesión no cambia.

### 4.6 `Retry-After` (RF-18, RF-19, D-2)
- `session-base-query.ts`: si `result.error.status === 429` y `meta.response.headers.get('Retry-After')` existe, devuelve el error con `data: { ...data, retryAfter: <cabecera> }`.
- `toApiError`: `z.coerce.number().int().positive()` sobre `data.retryAfter` → `retryAfterSeconds`, o `undefined`.
- `tooManyAttemptsMessage(seconds)`: `Math.ceil(seconds / 60)` con un mínimo de 1.

## 5. Interfaz

- **Plantilla:** las cuatro páginas usan `AuthLayout` con la misma tarjeta, encabezado y ancho que el inicio de sesión (RNF-03).
- **`/verify-email`:** título «Verifica tu email», una línea de explicación y el botón primario «Verificar email» a todo el ancho. Con el enlace no válido, `InvalidLinkNotice`.
- **Formularios de pedir enlace:** título, una línea, campo email, `TurnstileField` y botón primario («Enviar enlace»). Tras enviar, `Notice` con el mensaje de RF-09 y el enlace «Volver a iniciar sesión».
- **`/reset-password`:** título «Elige una contraseña nueva», `PasswordInput` (con su botón de mostrar) y botón «Guardar contraseña».
- **Inicio de sesión:** «¿Olvidaste tu contraseña?» como enlace de texto bajo el campo contraseña, con objetivo táctil de 44 px.
- **Skills:** se cargan `emil-design-eng` para encajar las páginas y `mobile-native` para el teclado y el toque en móvil (AGENTS.md §8).

## 6. Decisiones técnicas

- **D-1 — Token en el estado del hook y fragmento quitado con React Router.**
  - `navigate(..., { replace: true })` cambia la URL sin añadir una entrada al historial y sin recargar.
  - El token queda solo en memoria durante la vida de la página: si se recarga, el enlace deja de valer en esta pestaña (caso límite de la spec), a cambio de no guardarlo nunca en el navegador (RNF-01).
  - Se descarta `sessionStorage`, que lo dejaría guardado.
- **D-2 — `Retry-After` dentro de `error.data`.**
  - `validatedResult` y los hooks solo ven el `FetchBaseQueryError`, no el `meta` con la respuesta.
  - Meterlo en `data` no cambia el tipo de RTK Query, y `toApiError` ya valida `data` con Zod.
  - Se descarta un `queryFn` por endpoint, que repetiría la lectura de la cabecera en el inicio de sesión, el cambio de contraseña y el borrado de la cuenta.
- **D-3 — Un formulario parametrizado para reenviar y recuperar.** Las dos páginas solo difieren en textos, endpoint y acción de Turnstile. Dos copias superarían el 3 % de duplicación de Sonar. `kind` es una unión de literales, no un `enum` ni una prop de contenido: los textos salen de `auth.texts.ts` según `kind`, dentro del hook.
- **D-4 — `useEndLocalSession` sin llamar a `/auth/logout`.** Tras restablecer o cambiar la contraseña, la API ya ha cerrado la sesión y borrado las cookies (API-006 RF-17, RF-21). Llamar a `/auth/logout` respondería `401` y pasaría por el flujo de sesión caducada, con su mensaje. El borrado de datos y el aviso a las demás pestañas son los del cierre de sesión (004 RF-01, RF-04).
- **D-5 — Avisos del inicio de sesión en el estado de navegación.**
  - Ya es así con `registered`. Se amplía a una unión validada con Zod.
  - No viajan en la URL: un enlace compartido no muestra «Contraseña cambiada».
  - `expired` sigue en la URL (`?reason=expired`) porque lo genera la ruta protegida y lo necesita `returnTo` (004 RF-08).
- **D-6 — Rutas públicas fuera de `ProtectedRoute`.** `/verify-email` y `/reset-password` no deben redirigir con sesión (RF-23). Mientras se comprueba la sesión al arrancar (`status: 'unknown'`) ya se pueden usar: la verificación no depende de la sesión, y el restablecimiento solo la mira al terminar.
- **D-7 — El camino feliz de los enlaces, en Jest.** La API de desarrollo verifica las cuentas sola y los E2E no leen emails, así que no hay token válido. Por decisión del usuario, no se simula la API en Playwright (spec, *Clarificaciones*). Jest prueba el éxito de los hooks y las páginas con la API simulada, y `quickstart.md` lo cubre de punta a punta.

## 7. Estrategia de tests

| Nivel | Qué | RF |
| :--- | :--- | :--- |
| Utilidades | `tooManyAttemptsMessage` (702 → 12, 60 → 1, 61 → 2, 30 → 1, `undefined`); `toApiError` con `retryAfter` válido, `0`, negativo, decimal o texto; códigos nuevos; `loginEntry` y `linkEmailState` con estados válidos y basura | RF-10, RF-18, RF-19, RF-21 |
| Base query | Un `429` con `Retry-After` copia la cabecera; sin cabecera, sin `retryAfter`; otros estados intactos | RF-18, RF-19 |
| Esquemas | `request-link.schema` y `reset-password.schema` con cada regla y su mensaje | RF-22 |
| Hooks | `useLinkToken` (lee y quita el fragmento, sin token, StrictMode, conserva `state`); `useVerifyEmail` (no envía sin clic, envío único, éxito, inválido, error inesperado); `useRequestLinkForm` (`resend` y `forgot`: cuerpo, acción, prerrelleno, `sent`, errores de Turnstile y de validación); `useResetPasswordForm` (éxito sin sesión y con sesión, inválido, error de `newPassword`); `useEndLocalSession`; `useLogout` sin cambios; `useLoginForm` (`EMAIL_NOT_VERIFIED`, minutos); `useRegisterForm` (aviso); `usePasswordForm` (éxito → cierre local) | RF-01 a RF-21 |
| Páginas | Las 4 páginas pintan botón, formulario o enlace no válido según el estado; el inicio de sesión muestra «¿Olvidaste tu contraseña?» y los avisos nuevos | RF-02, RF-06, RF-07, RF-09, RF-12, RF-16, RF-17, RF-21 |
| Router | Con sesión: verify y reset se abren, forgot y resend van al tablero | RF-11, RF-23 |
| E2E (6 proyectos) | Specs de la sección 3.2, con la comprobación responsive de AGENTS.md en cada pantalla | RF-01, RF-05 a RF-13, RF-15, RF-16, RF-20 a RF-23, RNF-01, RNF-02, CE-01 a CE-04 |

- **Nombres de los tests:** citan su RF (`it('RF-02: no envía nada hasta pulsar «Verificar email»', …)`).
- **`EMAIL_NOT_VERIFIED`, `Retry-After` y los enlaces válidos:** solo en Jest, porque la API de desarrollo no los produce (S-02, D-7).

## 8. Trazabilidad

| RF | Tarea | Test |
| :--- | :--- | :--- |
| RF-01, RF-12 | T006, T007, T009 | `use-link-token.hook.test.tsx`, `verify-email.e2e.ts`, `reset-password.e2e.ts` |
| RF-02 a RF-06 | T007 | `use-verify-email.hook.test.tsx`, `verify-email.page.test.tsx`, `verify-email.e2e.ts` |
| RF-07 a RF-10 | T008 | `use-request-link-form.hook.test.tsx`, `forgot-password.page.test.tsx`, `resend-verification.page.test.tsx`, `forgot-password.e2e.ts`, `resend-verification.e2e.ts` |
| RF-11, RF-23 | T010 | `router.test.tsx`, specs E2E de las 4 páginas |
| RF-13 a RF-15 | T009 | `use-reset-password-form.hook.test.tsx`, `reset-password.page.test.tsx`, `reset-password.e2e.ts` |
| RF-16, RF-17 | T011 | `use-login-form.hook.test.tsx`, `login.page.test.tsx`, `login.e2e.ts` |
| RF-18, RF-19 | T002, T012 | `too-many-attempts.util.test.ts`, `api-error.util.test.ts`, `session-base-query.test.ts`, hooks de login y de cuenta |
| RF-20 | T005, T013 | `use-end-local-session.hook.test.tsx`, `use-password-form.hook.test.tsx`, `account.e2e.ts` |
| RF-21 | T011 | `use-register-form.hook.test.tsx`, `login-notice.util.test.ts`, `register.e2e.ts` |
| RF-22 | T004, T014 | `request-link.schema.test.ts`, `reset-password.schema.test.ts`, specs E2E de los formularios |

## 9. Riesgos

- **R-1 — El navegador no deja leer `Retry-After`.** El front (`localhost:5173`, `kompitu.yandrydev.cloud`) y la API (`localhost:3000`, `apikompitu.yandrydev.cloud`) son orígenes distintos. `Retry-After` no es una cabecera que el navegador exponga por defecto a una petición entre orígenes. El middleware de CORS de TaskApiSDD no envía `Access-Control-Expose-Headers` (`src/shared/infrastructure/http/cors.middleware.ts`).
  - *Efecto:* `headers.get('Retry-After')` devuelve `null` y siempre se muestra el texto genérico de RF-19. No rompe nada, pero RF-18 no se ve en el navegador.
  - *Solución (hecha el 2026-12-20):* enmienda de API-006 RF-37, aprobada por el usuario, y tarea T047 de la API: `createCorsMiddleware` envía `Access-Control-Expose-Headers: Retry-After` al origen del frontend. Hace falta la API con ese cambio (rama `006-login-reset-send-email`); con una API anterior, el front muestra el texto genérico de RF-19.
- **R-2 — Despliegue antes que la API 006 (S-03).** Las 4 páginas responden con el error inesperado (001 RF-44) hasta que la API exista; los E2E de esas páginas necesitan la API 006 en local.
- **R-3 — Cambio de contraseña y sesión caducada.** Si el cierre local llega después de otra petición en curso, esa petición recibe `INVALID_TOKEN` y dispara el flujo de sesión caducada. *Solución:* `useEndLocalSession` despacha `sessionEnded` antes de navegar, y `expireSession` solo actúa con la sesión `authenticated`.
- **R-4 — Turnstile con las acciones nuevas.** Las *site keys* de prueba aceptan cualquier acción (S-04). En producción, la API compara la acción con la que devuelve Cloudflare: una errata daría `TURNSTILE_FAILED`. *Solución:* las acciones vienen del tipo `TurnstileAction` y los tests comprueban el valor exacto.

## Registro de cambios

- **2026-12-20** — Creación del plan a partir de la spec aprobada, sobre el borrador revisado por el usuario. Añadido R-1 (`Retry-After` no expuesto por CORS en la API). Estado → *Aprobado*.
- **2026-12-20** — R-1 resuelto: enmienda de API-006 RF-37 aprobada e implementada en TaskApiSDD (T047), que expone `Retry-After` al origen del frontend.
