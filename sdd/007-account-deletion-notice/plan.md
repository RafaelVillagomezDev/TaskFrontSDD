# Plan: Aviso de baja de la cuenta
Spec: `sdd/007-account-deletion-notice/spec.md` (Implementada) · Estado: Aprobado · Fecha: 2026-12-24

Los RF de este plan son los de la spec 007. Los de otras funcionalidades se citan como «001 RF-xx» y «006 RF-xx».

## 1. Resumen técnico

Sin dependencias nuevas, sin Context, sin endpoints ni esquemas de formulario nuevos.

- **D-1:** `useDeleteAccount` deja de repetir el cierre de sesión (`sessionEnded`, `announceSessionEnd` y `navigate`) y llama a `useEndLocalSession('accountDeleted')`, como el cambio de contraseña (plan 006, D-4). El aviso viaja en el estado de navegación y en `signedOutNotice`, así que la redirección de la ruta privada no lo pisa (tasks 006, T013) (RF-01, RF-02).
- **D-2:** `accountDeleted` se añade al enum de `loginStateSchema` y su texto a `AUTH_TEXTS.login.notices`. La página de inicio de sesión ya pinta cualquier aviso del enum con `Notice` (RNF-02).
- **D-3:** la advertencia de `ACCOUNT_TEXTS.deleteAccount.warning` cambia al texto de RF-03.

## 2. Comprobación constitucional

Ninguna excepción. Todo el estado sigue en hooks y los textos en `texts/`. El estado de navegación se valida con Zod. Cada RF tiene su test en Jest y en E2E.

## 3. Archivos

| Archivo | Acción | Qué |
| :--- | :--- | :--- |
| `src/modules/auth/hooks/login-notice.util.ts` | Modifica | `accountDeleted` en el enum (D-2). |
| `src/modules/auth/texts/auth.texts.ts` | Modifica | Texto del aviso (RF-01). |
| `src/modules/account/hooks/use-delete-account.hook.ts` | Modifica | `useEndLocalSession('accountDeleted')` (D-1). |
| `src/modules/account/texts/account.texts.ts` | Modifica | Advertencia de RF-03. |
| Tests de `login-notice.util`, `login.page`, `use-delete-account.hook` y `delete-account-dialog.component` | Modifica | RF-01 a RF-03. |
| `e2e/specs/account.e2e.ts` | Modifica | Aviso tras borrar y advertencia nueva. |

## 4. Riesgos

- **R-1:** en E2E la API tiene `EMAIL_AUTO_VERIFY=true` y no envía el email (API-007 RF-04). El E2E comprueba el aviso, no el email.
