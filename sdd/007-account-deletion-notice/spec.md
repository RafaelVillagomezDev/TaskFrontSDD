# Feature: Aviso de baja de la cuenta
Rama: 007-account-deletion-notice · Estado: Implementada · Fecha: 2026-12-24

Depende de TaskApiSDD:
- `../TaskApiSDD/sdd/002-user-accounts/spec.md` (borrar la cuenta, «API-002 RF-29»).
- `../TaskApiSDD/sdd/007-account-deletion-email/spec.md` (aviso por email al darse de baja, «API-007 RF-xx»), en estado *Aprobada* e implementada.

Los requisitos de esta aplicación se citan como «001 RF-xx» (MVP) y «006 RF-xx» (verificación del email). **Modifica 001 RF-49** (borrar la cuenta).

## Contexto y objetivo

Desde la API 007, después de borrar la cuenta con `DELETE /me`, la API envía al email de la cuenta el aviso «Tu cuenta de Kompitu se ha eliminado» (API-007 RF-01, RF-02). El contrato no cambia: mismo cuerpo, misma respuesta `200` y ningún error nuevo. Si el envío falla, la respuesta sigue siendo `200` (API-007 RF-03). Con la verificación automática activada, que es lo que se usa en desarrollo y en las E2E, no se envía nada (API-007 RF-04).

Hoy el front tiene dos huecos:
- Después de borrar la cuenta lleva al inicio de sesión sin ningún aviso, así que el usuario no sabe si la baja ha funcionado.
- El diálogo dice que se borran «tu cuenta, todas tus tareas y todos tus avisos». En realidad también se borran las sesiones pomodoro y las rachas (API-007 RF-05), y no menciona el email.

Esta funcionalidad confirma la baja en el inicio de sesión y completa la advertencia del diálogo.

## Historias de usuario (con prioridad y prueba independiente)

001 RF-01 a RF-08 son transversales y aplican a todas las historias.

### HU-01 — Saber que mi cuenta se ha eliminado (P1)
Como usuario que borra su cuenta, quiero ver una confirmación al terminar, para saber que la baja ha funcionado y que me llegará un email.
- **Prueba independiente:** con la API simulada en Jest, confirmar el borrado con la contraseña correcta y comprobar que se abre el inicio de sesión con el aviso de cuenta eliminada. En E2E, con la API real, borrar una cuenta recién creada y ver el aviso.
- **Escenarios:**
  - Dado el diálogo de borrado abierto, cuando el usuario confirma con su contraseña correcta, entonces llega al inicio de sesión con el aviso «Tu cuenta y todos sus datos se han eliminado. Te enviaremos un email para confirmarlo.»
  - Dado el aviso visible, cuando el usuario recarga la página o abre `/login` desde un enlace, entonces el aviso no aparece.
- **RF:** RF-01, RF-02.

### HU-02 — Saber qué se borra antes de confirmar (P2)
Como usuario a punto de borrar su cuenta, quiero que la advertencia diga todo lo que se elimina y que recibiré un email, para decidir sabiendo lo que pasa.
- **Prueba independiente:** abrir el diálogo de borrado y comprobar el texto de la advertencia.
- **RF:** RF-03.

## Requisitos funcionales (EARS, con ID RF-xx)

- **RF-01** — Cuando la API confirma el borrado de la cuenta (API-002 RF-29), el sistema deberá llevar al usuario a la pantalla de inicio de sesión con el aviso «Tu cuenta y todos sus datos se han eliminado. Te enviaremos un email para confirmarlo.» Modifica 001 RF-49, que llevaba al inicio de sesión sin ningún aviso.
- **RF-02** — El sistema deberá mostrar el aviso de RF-01 solo al llegar desde el borrado: no viaja en la URL, igual que los avisos de 006, así que ni al recargar ni desde un enlace compartido aparece.
- **RF-03** — Mientras el diálogo de borrado esté abierto, el sistema deberá avisar: «Se eliminarán para siempre tu cuenta, tus tareas, tus avisos, tus sesiones pomodoro y tus rachas. No se puede deshacer. Te enviaremos un email para confirmar la baja.» Modifica la advertencia de 001 RF-49.

## Contrato de la API

Sin cambios: `DELETE /me` tiene el mismo cuerpo, la misma respuesta y los mismos errores que en API-002 RF-29 (API-007, «Contrato de la API»).

## Requisitos no funcionales (RNF-xx, sin tecnología)

- **RNF-01** — Los textos nuevos están en español y salen del fichero de textos de su módulo (001 RNF-01).
- **RNF-02** — El aviso se anuncia a los lectores de pantalla como los demás avisos del inicio de sesión.

## Casos límite

- El envío del email falla, o no se envía porque la verificación automática está activada (API-007 RF-03, RF-04) → la API responde `200` igual y el front no puede distinguirlo. Por eso el aviso dice «Te enviaremos», que no promete que el email ya haya salido.
- Contraseña incorrecta → `WRONG_PASSWORD` bajo el campo, como hasta ahora. No hay navegación ni aviso.
- Otras pestañas abiertas → cierran la sesión por el canal de sesión como hasta ahora (004 RF-01, RF-04) y no muestran el aviso de baja.

## Fuera de alcance

- El contenido del email, que es de la API.
- La página `/register`, que ya existe y es a la que lleva el botón del email (API-007 RF-06, S-02).
- Deshacer la baja o tener un periodo de gracia.

## Criterios de éxito (CE-xx)

- **CE-01** — Toda baja con éxito termina en el inicio de sesión con el aviso de RF-01.
- **CE-02** — La advertencia del diálogo enumera lo mismo que el email de la API: tareas, avisos, sesiones pomodoro y rachas.

## Supuestos

- **S-01** — El aviso usa el mecanismo de avisos del inicio de sesión que ya existe en 006 (estado de navegación validado). No hay dependencias nuevas.
- **S-02** — Despliegue en cualquier orden respecto a la API 007: el texto es correcto con ella o sin ella, salvo la mención al email, que se cumple en cuanto la API 007 está en producción (ya lo está).

## Clarificaciones

- **2026-12-24** — ¿Qué alcance tiene? → El aviso tras la baja y la advertencia del diálogo ampliada. Lo ha elegido el responsable del proyecto.
- **2026-12-24** — ¿Cómo se redacta el aviso? → En tono prudente («Te enviaremos un email para confirmarlo»), porque el front no sabe si el envío ha funcionado. Se descartan «Te hemos enviado» y no mencionar el email.

## Registro de cambios

- **2026-12-24** — Creación a partir de la API 007 (commit `0cfaf50`) y de dos clarificaciones. Estado → *Borrador*, pendiente de la aprobación del responsable del proyecto.
- **2026-12-24** — Aprobada por el responsable del proyecto. Estado → *Aprobada*.
- **2026-12-24** — Todas las tareas hechas y cada RF con su test. Estado → *Implementada*.
