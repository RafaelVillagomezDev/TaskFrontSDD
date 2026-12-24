# Tasks: Aviso de baja de la cuenta
Spec: `spec.md` (Implementada) · Plan: `plan.md` (Aprobado) · Fecha: 2026-12-24

- **Formato:** `- [ ] T### Descripción — archivo(s) (RF-xx)`.
- **Verificación:** `$DC exec web pnpm lint && $DC exec web pnpm typecheck && $DC exec web pnpm test`, y E2E de la cuenta en los 6 proyectos.

- [x] T001 Aviso `accountDeleted` en el inicio de sesión — `src/modules/auth/hooks/login-notice.util.ts`, `src/modules/auth/texts/auth.texts.ts` y tests (RF-01, RF-02)
- [x] T002 El borrado de la cuenta cierra la sesión con `useEndLocalSession('accountDeleted')` — `src/modules/account/hooks/use-delete-account.hook.ts` y test (RF-01, RF-02)
- [x] T003 Advertencia del diálogo ampliada — `src/modules/account/texts/account.texts.ts` y test (RF-03)
- [x] T004 E2E: aviso tras borrar y advertencia nueva — `e2e/specs/account.e2e.ts` (RF-01, RF-03)
- [x] T005 Cierre: README, suite completa, quality gate, cada RF con su test y spec a *Implementada* — `README.md`, `spec.md` (todos)

## Registro de cambios

- **2026-12-24** — Creación de las tareas T001 a T005 a partir del plan aprobado.
- **2026-12-24** — T001 a T004 hechas, sin desviaciones del plan. Lint, typecheck, Jest (1260), E2E de la cuenta en los 6 proyectos (42) y quality gate en verde.
- **2026-12-24** — T005 hecha: Jest (1260), E2E en los 6 proyectos (1350) y quality gate en verde. Spec → *Implementada*. 5 de 5 tareas.
