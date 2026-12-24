# Plan: Textos legales del registro y páginas legales (versión portfolio)
Spec: `sdd/008-legal-pages/spec.md` (Implementada) · Estado: Aprobado · Fecha: 2026-12-24

Los RF de este plan son los de la spec 008. Las decisiones se numeran D-1, D-2… y los riesgos R-1, R-2…

## 1. Resumen técnico

Sin dependencias nuevas, sin Context, sin tokens nuevos y sin llamadas a la API. Se crea un módulo nuevo, `legal`, con tres páginas públicas. El registro gana el texto y los enlaces.

- **D-1 — Contenido como datos.** `legal.texts.ts` guarda cada documento como `{ title, sections: [{ heading, paragraphs }] }`. Un único componente, `LegalDocument`, pinta cualquiera de los tres. Los datos del responsable y la fecha de actualización están en un solo sitio, `legal.constants.ts` (RF-09):
  - nombre: `Yandry`;
  - email: `rafaelvillagomez.dev@gmail.com`;
  - alojamiento: `[Pendiente: proveedor y país del alojamiento]`;
  - `LEGAL_UPDATED_AT`.
- **D-2 — Layout.** Las páginas legales reutilizan `AuthLayout`, con la marca y una tarjeta de `max-w-dialog` (512 px). Ese ancho es cómodo para leer y mobile-first, y `DESIGN.md` no define un ancho de lectura (RNF-02).
- **D-3 — `TextLink` a `src/shared/ui/`.** Lo usan el registro (`auth`) y las páginas legales (`legal`). Moverlo evita que los dos módulos se importen entre sí. `AuthSwitch` e `InvalidLinkNotice` cambian solo la importación.
- **D-4 — `LegalLinks`.** Es una fila `flex-wrap` con los tres `TextLink`, de 44 px en móvil (RF-01). Se exporta desde `@modules/legal` y la usan el registro y cada página (RF-04). Acepta un `onClick` opcional, sin contenido por props.
- **D-5 — Borrador del registro (RF-02).** Antes de seguir un enlace legal, `useRegisterForm` reemplaza la entrada actual del historial con `{ email, name }` en el estado de navegación. Al volver atrás, los valores por defecto salen de ese estado, validado con Zod. La contraseña no se guarda.
- **D-6 — Rutas.** `/terms`, `/privacy` y `/about` son públicas, fuera de `ProtectedRoute`, como `/verify-email` (RF-03). «Volver a Kompitu» lleva a `ROUTES.board`, y la ruta protegida decide entre el tablero y el inicio de sesión (RF-04).
- **D-7 — Almacenamiento comprobado.** Comprobado en el navegador el 2026-12-24, en local y en producción: Turnstile no pone cookies, pero el iframe de `challenges.cloudflare.com` guarda `cf.turnstile.u` en su `localStorage`. La tabla de RF-07 lo incluye como almacenamiento de seguridad de Cloudflare, exento de consentimiento.
  - Cloudflare transfiere datos a EE. UU. con el Marco de Privacidad de Datos UE-EE. UU. y, si decae, con cláusulas contractuales tipo (política de privacidad de Cloudflare, sección 7).
  - De Resend se dice que trata los datos en EE. UU. con las garantías del RGPD, sin afirmar un mecanismo concreto que no se ha comprobado (S-03).

## 2. Comprobación constitucional

Ninguna excepción. Páginas y componentes sin estado: el borrador va en el hook. Textos en `texts/`. Sin `dangerouslySetInnerHTML`: los párrafos son texto plano y el email se pinta como un enlace `mailto:` con `Button as="a" variant="link"`. Cada componente, página y hook nuevo tiene su test, y hay E2E de las tres páginas con la comprobación responsive.

## 3. Archivos

| Archivo | Acción | Qué |
| :--- | :--- | :--- |
| `src/shared/ui/text-link.component.tsx` (+ test) | Mueve | Desde `auth/components` (D-3). |
| `src/shared/router/routes.constants.ts`, `router.tsx` | Modifica | `terms`, `privacy`, `about` públicas (D-6). |
| `src/modules/legal/constants/legal.constants.ts` | Nuevo | Responsable, alojamiento y fecha (D-1). |
| `src/modules/legal/texts/legal.texts.ts` | Nuevo | Los tres documentos, los enlaces y la tabla de almacenamiento (RF-05 a RF-08). |
| `src/modules/legal/components/legal-document.component.tsx` | Nuevo | `h1`, fecha, secciones `h2`, tabla de almacenamiento opcional como `children`, `LegalLinks` y «Volver a Kompitu» (RF-04). |
| `src/modules/legal/components/legal-links.component.tsx` | Nuevo | D-4. |
| `src/modules/legal/pages/terms.page.tsx`, `privacy.page.tsx`, `about.page.tsx` | Nuevo | Una por documento. |
| `src/modules/legal/index.ts` | Nuevo | Páginas y `LegalLinks`. |
| `src/modules/auth/hooks/use-register-form.hook.ts`, `register-draft.util.ts` | Modifica / Nuevo | Borrador (D-5). |
| `src/modules/auth/pages/register.page.tsx`, `auth.texts.ts` | Modifica | Texto de RF-01 y `LegalLinks`. |
| `e2e/pages/legal.po.ts`, `e2e/specs/legal.e2e.ts` | Nuevo | Registro → páginas → atrás, contenido, teclado y responsive. |

## 4. Riesgos

- **R-1:** el marcador del alojamiento se ve en producción si se despliega antes de rellenarlo (S-02).
- **R-2:** los textos son un borrador sin revisión jurídica (S-01).
