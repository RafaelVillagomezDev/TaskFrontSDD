# Tasks: Textos legales del registro y páginas legales (versión portfolio)
Spec: `spec.md` (Implementada) · Plan: `plan.md` (Aprobado) · Fecha: 2026-12-24

- **Formato:** `- [ ] T### Descripción — archivo(s) (RF-xx)`.
- **Verificación:** `$DC exec web pnpm lint && $DC exec web pnpm typecheck && $DC exec web pnpm test`, E2E en los 6 proyectos y quality gate.

- [x] T001 Mover `TextLink` a `src/shared/ui/` y actualizar sus importaciones — `src/shared/ui/text-link.component.tsx`, `auth-switch.component.tsx`, `invalid-link-notice.component.tsx`, `login.page.tsx` y test (RF-01)
- [x] T002 Módulo `legal`: constantes, textos, `LegalLinks`, `LegalDocument` y las tres páginas — `src/modules/legal/**` y tests (RF-04 a RF-09)
- [x] T003 Rutas públicas `/terms`, `/privacy` y `/about` — `routes.constants.ts`, `router.tsx` y test (RF-03)
- [x] T004 Registro: texto, `LegalLinks` y borrador al volver atrás — `register.page.tsx`, `use-register-form.hook.ts`, `register-draft.util.ts`, `auth.texts.ts` y tests (RF-01, RF-02)
- [x] T005 E2E: registro → cada página → atrás, contenido, teclado y responsive — `e2e/pages/legal.po.ts`, `e2e/specs/legal.e2e.ts` (RF-01 a RF-04, RNF-02)
- [x] T006 Cierre: README, suite completa, quality gate y spec a *Implementada* (todos)

## Registro de cambios

- **2026-12-24** — Creación de las tareas T001 a T006 a partir del plan aprobado.
- **2026-12-24** — T001 a T005 hechas. Desviaciones del plan, sin cambio de comportamiento:
  - **T002:** la lista de cookies es `StorageList`, una ficha por elemento con `<dl>` y no una tabla, para leerse en 360 px sin desplazamiento horizontal. El email se pinta como texto, no como `mailto:`.
  - **T004:** `opensInSameTab` está en `register-draft.util.ts`: un clic con modificadores abre otra pestaña y no guarda nada.
  - Lint, typecheck, Jest (1280), E2E de `legal` y `register` en los 6 proyectos (48) y quality gate en verde (0 incidencias, 97,6 % de cobertura).
- **2026-12-24** — T006 hecha: E2E completa en los 6 proyectos (1385 de 1386; el fallo es el intermitente RF-48 de `account.e2e.ts` en chromium-tablet, un `fill` perdido ajeno a la 008, que pasa 35 de 35 al repetirlo), quality gate en verde y spec → *Implementada*. 6 de 6 tareas.
- **2026-12-24** — Alojamiento rellenado (Francia, UE): sin marcadores; ya se puede desplegar a `main`.
