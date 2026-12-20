# Feature: Verificación del email y recuperación de la contraseña
Rama: 006-email-verification-password-reset · Estado: Implementada · Fecha: 2026-12-20

Depende de TaskApiSDD:
- `../TaskApiSDD/sdd/002-user-accounts/spec.md` (cuentas y sesión, «API-002 RF-xx»).
- `../TaskApiSDD/sdd/005-turnstile-bot-protection/spec.md` (Turnstile, «API-005 RF-xx»).
- `../TaskApiSDD/sdd/006-email-verification-password-reset/spec.md` (verificación y recuperación por email, «API-006 RF-xx»), en estado *Aprobada* e implementada.

Los requisitos de esta aplicación se citan como «001 RF-xx» (MVP), «004 RF-xx» (seguridad del front) y «005 RF-xx» (Turnstile). **Modifica 001 RF-01** (aviso tras el registro), **001 RF-05** (tiempo de bloqueo) y **001 RF-39** (cambio de contraseña).

## Contexto y objetivo

La API 006 ya exige verificar el email antes del primer inicio de sesión y permite recuperar una contraseña olvidada con un enlace enviado por email. Los enlaces apuntan a esta aplicación:

- `<origen>/verify-email#token=<token>`
- `<origen>/reset-password#token=<token>`

El token va en el fragmento (`#`) para que el navegador no lo envíe al servidor del front (API-006 RF-32). Caduca a los 10 minutos y vale una sola vez (API-006 RF-23).

Hoy el front no tiene esas páginas, no permite pedir otro enlace ni recuperar la contraseña, y además:
- tras el registro dice «Ya puedes iniciar sesión», algo que con la 006 deja de ser cierto;
- no sabe qué hacer con `EMAIL_NOT_VERIFIED`;
- anuncia siempre «15 minutos» de bloqueo;
- tras cambiar la contraseña mantiene una sesión que la API ya ha cerrado (API-006 RF-21).

Según API-006 S-03, **esta funcionalidad se despliega antes que la API 006**. Hasta entonces las rutas nuevas de la API responden `ROUTE_NOT_FOUND` y no llega ningún enlace.

## Historias de usuario (con prioridad y prueba independiente)

001 RF-01 a RF-08, 004 RF-01 a RF-08 y 005 RF-01 a RF-15 son transversales y aplican a todas las historias.

### HU-01 — Verificar mi email desde el enlace (P1)
Como persona que se acaba de registrar, quiero abrir el enlace del email y confirmar mi cuenta, para poder iniciar sesión.
- **Por qué P1:** sin esta página, nadie que se registre con la 006 puede entrar.
- **Prueba independiente:** con la API simulada en Jest, abrir `/verify-email#token=abc`, comprobar que el token desaparece de la URL, pulsar «Verificar email» y llegar al inicio de sesión con el aviso de email verificado. Con la API real (E2E), un token inventado muestra el error de enlace no válido.
- **Escenarios:**
  - Dado un enlace de verificación, cuando se abre, entonces el token desaparece de la barra de direcciones y la página muestra el botón «Verificar email», sin enviar nada todavía.
  - Dado el botón visible, cuando el usuario lo pulsa y la API acepta el token, entonces la aplicación lo lleva al inicio de sesión con el aviso de email verificado.
  - Dado un enlace usado, caducado o inventado, cuando el usuario pulsa el botón, entonces ve que el enlace no es válido y un acceso para pedir otro.
  - Dado un enlace sin token, cuando se abre, entonces ve directamente que el enlace no es válido y el acceso para pedir otro.
- **RF:** RF-01 a RF-06, RF-21.

### HU-02 — Pedir otro enlace de verificación (P1)
Como persona registrada sin verificar, quiero pedir otro enlace, por si el primero caducó o no llegó.
- **Por qué P1:** con enlaces de 10 minutos y sin poder entrar hasta verificar, sin reenvío una cuenta quedaría inutilizable.
- **Prueba independiente:** E2E contra la API real: desde el aviso de `EMAIL_NOT_VERIFIED` del inicio de sesión o desde el aviso del registro, llegar a `/resend-verification` con el email escrito, enviarlo y ver la respuesta genérica.
- **Escenarios:**
  - Dado el formulario de reenvío, cuando el usuario envía un email válido y supera Turnstile, entonces ve el mensaje genérico de RF-09, exista o no la cuenta.
  - Dado un inicio de sesión rechazado con `EMAIL_NOT_VERIFIED`, cuando se muestra el error, entonces incluye un enlace a `/resend-verification` con el email ya escrito.
  - Dado el aviso tras el registro, cuando el usuario pulsa «Pide otro enlace», entonces llega a `/resend-verification` con el email ya escrito.
- **RF:** RF-07 a RF-11, RF-16, RF-17, RF-22, RF-23.

### HU-03 — Recuperar mi contraseña olvidada (P1)
Como usuario que ha olvidado su contraseña, quiero recibir un enlace y elegir una nueva, para volver a entrar.
- **Por qué P1:** hoy una contraseña olvidada deja la cuenta perdida.
- **Prueba independiente:** E2E contra la API real: desde «¿Olvidaste tu contraseña?» del inicio de sesión, enviar el email y ver la respuesta genérica; abrir `/reset-password#token=inventado`, escribir una contraseña válida y ver el error de enlace no válido. El restablecimiento correcto se prueba con Jest y en la guía manual.
- **Escenarios:**
  - Dado el inicio de sesión, cuando el usuario pulsa «¿Olvidaste tu contraseña?», entonces llega a `/forgot-password` con el email que hubiera escrito.
  - Dado el formulario de recuperación, cuando envía un email válido y supera Turnstile, entonces ve el mensaje genérico de RF-09.
  - Dado un enlace de recuperación vigente, cuando el usuario escribe una contraseña nueva válida y la envía, entonces la aplicación cierra la sesión local si la había y lo lleva al inicio de sesión con el aviso de contraseña restablecida.
  - Dado un enlace usado, caducado o inventado, cuando envía la contraseña nueva, entonces ve que el enlace no es válido y un acceso para pedir otro.
- **RF:** RF-07 a RF-15, RF-21, RF-22.

### HU-04 — Saber cuánto falta para desbloquear mi cuenta (P2)
Como usuario bloqueado por demasiados intentos, quiero saber cuánto me queda de espera, para no volver a intentarlo antes de tiempo.
- **Por qué P2:** mejora un mensaje que ya existe (001 RF-05).
- **Prueba independiente:** con Jest, una respuesta `429 TOO_MANY_ATTEMPTS` con `Retry-After: 702` muestra «12 minutos», y con `Retry-After: 30`, «1 minuto».
- **RF:** RF-18, RF-19.

### HU-05 — Volver a iniciar sesión tras cambiar la contraseña (P2)
Como usuario que cambia su contraseña desde su cuenta, quiero que la aplicación me lleve al inicio de sesión, porque la API ha cerrado todas mis sesiones.
- **Por qué P2:** sin este cambio, la siguiente acción falla con la sesión ya cerrada y el usuario ve el mensaje de sesión caducada en lugar de una explicación.
- **Prueba independiente:** E2E contra la API real: cambiar la contraseña en `/account` y llegar al inicio de sesión con el aviso de contraseña cambiada; iniciar sesión con la nueva.
- **RF:** RF-20.

## Requisitos funcionales (EARS, con ID RF-xx)

### Página de verificación del email (`/verify-email`)
- **RF-01** — Cuando se abre `/verify-email`, el sistema deberá leer el token del fragmento `#token=` y quitar el fragmento de la barra de direcciones sin añadir una entrada al historial, antes de mostrar nada.
- **RF-02** — Mientras haya un token, el sistema deberá mostrar el botón «Verificar email» y no enviar nada a la API hasta que el usuario lo pulse, para que los escáneres de enlaces del correo no gasten el token.
- **RF-03** — Cuando el usuario pulsa «Verificar email», el sistema deberá enviar el token en el campo `token` del cuerpo de `POST /auth/verify-email` (API-006 RF-28), con el token CSRF previo a la sesión como el inicio de sesión. Mientras espera la respuesta, el botón deberá mostrar el estado de envío y no aceptar otro clic.
- **RF-04** — Cuando la API responde `200`, el sistema deberá llevar al usuario al inicio de sesión con el aviso «Email verificado. Ya puedes iniciar sesión.». Si hay una sesión abierta, el inicio de sesión lo lleva al tablero como hoy.
- **RF-05** — Si la API responde `INVALID_EMAIL_TOKEN` o `VALIDATION_ERROR` en el campo `token`, entonces el sistema deberá mostrar «El enlace no es válido o ha caducado.» y un enlace «Pedir otro enlace» a `/resend-verification`.
- **RF-06** — Si se abre `/verify-email` sin token o con un token vacío, entonces el sistema deberá mostrar directamente el mensaje y el enlace de RF-05, sin el botón.

### Formularios para pedir un enlace (`/resend-verification` y `/forgot-password`)
- **RF-07** — El sistema deberá ofrecer en `/resend-verification` un formulario «Reenviar email de verificación» y en `/forgot-password` un formulario «Recuperar contraseña». Cada uno tiene un campo email con las reglas de RF-22 y su widget de Turnstile con la acción `resend_verification` o `forgot_password` (API-006 RF-10). Ambos aplican 005 RF-03 a RF-08, RF-13 y RF-14.
- **RF-08** — Cuando el usuario envía el formulario con un email válido y un token de Turnstile, el sistema deberá enviar `{ email, turnstileToken }` a `POST /auth/resend-verification` o a `POST /auth/forgot-password`, con el token CSRF previo a la sesión.
- **RF-09** — Cuando la API responde `200`, el sistema deberá sustituir el formulario por un mensaje propio que no revele si el email tiene cuenta. En el reenvío: «Si el email pertenece a una cuenta pendiente de verificar, recibirás un enlace en unos minutos.». En la recuperación: «Si el email pertenece a una cuenta, recibirás un enlace para restablecer la contraseña en unos minutos.». Ambos añaden «El enlace caduca en 10 minutos.» y un enlace para volver al inicio de sesión.
- **RF-10** — Cuando se abre una de estas páginas con un email en el estado de navegación (RF-16, RF-17), el sistema deberá escribirlo en el campo email. El email nunca viaja en la URL.
- **RF-11** — Mientras hay una sesión abierta, el sistema deberá llevar al tablero cualquier intento de abrir `/resend-verification` o `/forgot-password`, como hace hoy con el inicio de sesión y el registro.

### Página de restablecimiento (`/reset-password`)
- **RF-12** — Cuando se abre `/reset-password`, el sistema deberá leer y quitar el token del fragmento como en RF-01. Sin token, deberá mostrar «El enlace no es válido o ha caducado.» y un enlace «Pedir otro enlace» a `/forgot-password`, sin el formulario.
- **RF-13** — Mientras haya un token, el sistema deberá mostrar un formulario con el campo «Contraseña nueva» con las reglas de RF-22. Al enviarlo, deberá mandar `{ token, newPassword }` a `POST /auth/reset-password` con el token CSRF previo a la sesión (API-006 RF-16, RF-28).
- **RF-14** — Cuando la API responde `200`, el sistema deberá cerrar la sesión local si había una abierta, con el borrado de datos y el aviso a las demás pestañas de un cierre de sesión (004 RF-01, RF-04), porque la API ya ha cerrado todas las sesiones de la cuenta (API-006 RF-17). Después deberá llevar al usuario al inicio de sesión con el aviso «Contraseña restablecida. Inicia sesión con la nueva.».
- **RF-15** — Si la API responde `INVALID_EMAIL_TOKEN` o `VALIDATION_ERROR` en el campo `token`, entonces el sistema deberá sustituir el formulario por el mensaje y el enlace de RF-12. Si responde `VALIDATION_ERROR` en `newPassword`, deberá mostrar el error bajo el campo y conservar lo escrito.

### Cambios en el inicio de sesión y el registro
- **RF-16** — El sistema deberá mostrar en el inicio de sesión el enlace «¿Olvidaste tu contraseña?» a `/forgot-password`, que lleva el email escrito en el formulario, si lo hay, en el estado de navegación.
- **RF-17** — Cuando el inicio de sesión responde `EMAIL_NOT_VERIFIED` (API-006 RF-08), el sistema deberá mostrar «Tienes que verificar tu email antes de iniciar sesión. Revisa tu correo.» con un enlace «Pedir otro enlace» a `/resend-verification`, que lleva el email del formulario en el estado de navegación. Lo escrito se conserva y el widget de Turnstile se reinicia (005 RF-05).
- **RF-21** — Cuando el registro termina con `201`, el sistema deberá llevar al inicio de sesión con el email ya escrito y el aviso «Cuenta creada. Revisa tu email y abre el enlace para verificarla. ¿No te llega?», seguido de un enlace «Pide otro enlace» a `/resend-verification` con el email en el estado de navegación. El aviso es el mismo se haya enviado el email, haya fallado el envío (API-006 RF-07) o la cuenta se haya verificado sola en desarrollo (API-006 RF-38): el sistema no lee el `message` de la respuesta. **Sustituye el mensaje de 001 RF-01.**

### Bloqueo por intentos fallidos (modifica 001 RF-05)
- **RF-18** — Cuando una petición responde `TOO_MANY_ATTEMPTS` con la cabecera `Retry-After` (API-006 RF-37), el sistema deberá informar «Demasiados intentos fallidos. Podrás volver a intentarlo en N minutos.», con N igual a los segundos de la cabecera divididos entre 60 y redondeados hacia arriba, y «1 minuto» en singular. Aplica al inicio de sesión, al cambio de contraseña y al borrado de la cuenta.
- **RF-19** — Si la respuesta `TOO_MANY_ATTEMPTS` no trae `Retry-After` o su valor no es un número entero positivo de segundos, entonces el sistema deberá informar «Demasiados intentos fallidos. Espera unos minutos antes de volver a intentarlo.».

### Cambio de contraseña con sesión (modifica 001 RF-39)
- **RF-20** — Cuando el cambio de contraseña responde `200`, el sistema deberá cerrar la sesión local con el borrado de datos y el aviso a las demás pestañas de un cierre de sesión (004 RF-01, RF-04), y llevar al usuario al inicio de sesión con el aviso «Contraseña cambiada. Inicia sesión con la nueva.», porque la API ha cerrado todas las sesiones de la cuenta, incluida la actual (API-006 RF-21). **Sustituye a 001 RF-39.**

### Campos escribibles y acceso
- **RF-22** — El sistema deberá aplicar estas reglas, que amplían la tabla de 001 RF-46. Las contraseñas nunca se recortan.

| Formulario | Campo | Reglas |
| :--- | :--- | :--- |
| Reenviar verificación | Email | Obligatorio, formato de email, máximo 254 caracteres |
| Recuperar contraseña | Email | Obligatorio, formato de email, máximo 254 caracteres |
| Restablecer contraseña | Contraseña nueva | Obligatoria, de 12 a 128 caracteres, sin reglas de composición (API-002 RF-04) |

- **RF-23** — El sistema deberá permitir abrir `/verify-email` y `/reset-password` con o sin sesión abierta, y `/resend-verification` y `/forgot-password` solo sin sesión (RF-11). Las cuatro páginas son públicas: no exigen sesión.

## Requisitos no funcionales (RNF-xx, sin tecnología)

- Se heredan sin cambios 001 RNF-01 a RNF-06, 004 RNF-01 a RNF-03 y 005 RNF-01 a RNF-04.
- **RNF-01** — El token de un enlace no se guarda en el navegador, no se registra en la consola, no viaja en la URL de ninguna petición a la API y no permanece en la barra de direcciones ni en el historial tras abrir la página (API-006 RNF-03).
- **RNF-02** — Las cuatro páginas cumplen CONSTITUTION VII.4 y VII.5: se usan solo con teclado, los mensajes de resultado y de error se anuncian a los lectores de pantalla, y funcionan sin desplazamiento horizontal en móvil, tablet y escritorio.
- **RNF-03** — Las páginas nuevas reutilizan la estructura visual del inicio de sesión y el registro (tarjeta centrada, mismo encabezado y mismos componentes de formulario).

## Casos límite

- **Doble clic en «Verificar email»:** el segundo clic no envía nada (RF-03). Si el usuario abre el enlace dos veces en pestañas distintas, la segunda verificación responde `INVALID_EMAIL_TOKEN` → RF-05. Desde ahí puede iniciar sesión, porque el email ya está verificado.
- **Escáner de correo que abre el enlace:** no gasta el token porque no pulsa el botón (RF-02).
- **Recargar `/verify-email` o `/reset-password` tras abrirla:** el token ya no está en la URL (RF-01) → mensaje de enlace no válido; hay que abrir de nuevo el enlace del email.
- **Enlace abierto en otro navegador o dispositivo:** funciona; el token no depende de la sesión (API-006).
- **Restablecer con una sesión abierta de otra cuenta:** la API cierra las sesiones de la cuenta del token, no las de la sesión abierta. El sistema cierra igualmente la sesión local (RF-14) para no dejar al usuario con una cuenta distinta de la que acaba de recuperar.
- **Restablecer la contraseña de una cuenta sin verificar o bloqueada:** queda verificada y desbloqueada (API-006 RF-18, RF-19); el inicio de sesión con la nueva funciona al momento.
- **Registro con un email de una cuenta sin verificar:** `EMAIL_ALREADY_REGISTERED`, como hoy (001 RF-03). Quien controla el buzón la recupera desde «¿Olvidaste tu contraseña?».
- **Pedir otro enlace dos veces en menos de 1 minuto:** la API responde igual y no envía el segundo (API-006 RF-25); el front muestra el mismo mensaje de RF-09.
- **API 006 aún sin desplegar (API-006 S-03):** las rutas nuevas responden `ROUTE_NOT_FOUND` → mensaje de error inesperado de 001 RF-44 en las cuatro páginas; el resto de la aplicación funciona igual que hoy.
- **Bloqueo con 30 segundos restantes:** `Retry-After: 30` → «1 minuto» (RF-18).
- **Cambio de contraseña con dos pestañas abiertas:** ambas van al inicio de sesión sin mensaje de sesión caducada (RF-20, 004 RF-04).
- **Desarrollo con verificación automática (API-006 RF-38):** el aviso de RF-21 pide revisar un email que no llega; la cuenta ya puede iniciar sesión. Es aceptable porque solo ocurre fuera de producción: en producción la verificación es obligatoria (S-06).

## Fuera de alcance

- Enviar los emails, generar y validar los tokens y el bloqueo por intentos: están en API-006.
- Cambiar el email de una cuenta.
- Campo de confirmación de la contraseña nueva: el cambio de contraseña actual (001 RF-46) tampoco lo tiene.
- Comprobar en las E2E un enlace válido de verificación o de restablecimiento: la API de desarrollo verifica las cuentas sola y nadie lee los emails. Ese camino se prueba con Jest y en la guía manual (S-03).
- Simular respuestas de la API en las E2E (`page.route`): las E2E siguen yendo contra TaskApiSDD real (CONSTITUTION IV.5).
- Distinguir en el registro si el envío del email falló: la API no lo indica salvo con el texto del `message` (RF-21).

## Criterios de éxito (CE-xx)

- **CE-01** — 0 tokens de email en la barra de direcciones, en el historial del navegador, en el almacenamiento del navegador o en la URL de una petición a la API, tras abrir cualquiera de los dos enlaces.
- **CE-02** — 0 peticiones a `POST /auth/verify-email` al abrir `/verify-email` sin pulsar el botón.
- **CE-03** — Las E2E de `/resend-verification`, `/forgot-password`, `/reset-password` (token no válido y validación), `/verify-email` (token no válido o ausente), los enlaces del inicio de sesión y el cambio de contraseña pasan en los 6 proyectos de Playwright contra la API real.
- **CE-04** — Tras cambiar o restablecer la contraseña, 0 pantallas privadas abiertas con la sesión anterior en ninguna pestaña del navegador.

## Supuestos

- **S-01** — La API 006 está implementada y su contrato es el de `../TaskApiSDD/sdd/006-email-verification-password-reset/spec.md` (sección *Contrato de la API*): rutas públicas con CSRF previo a la sesión, `token` de 1 a 256 caracteres, `EMAIL_NOT_VERIFIED` (`403`), `INVALID_EMAIL_TOKEN` (`400`) y `Retry-After` en `TOO_MANY_ATTEMPTS`.
- **S-02** — La API de desarrollo tiene activada la verificación automática (API-006 RF-38 y S-06): el usuario y las cuentas de las E2E se registran e inician sesión sin verificar el email.
- **S-03** — La guía manual comprueba en producción (o en local con la verificación automática desactivada y una clave de Resend) los dos enlaces válidos: verificar una cuenta nueva y restablecer una contraseña, ambos de principio a fin.
- **S-04** — Las acciones `resend_verification` y `forgot_password` se aceptan con las *site keys* de prueba de 005 S-03, igual que `login` y `register`.
- **S-06** — En producción, toda cuenta nueva tiene que verificar su email antes de iniciar sesión. La API no arranca en producción con la verificación automática activada (API-006 RF-40), y el front no tiene ningún modo, variable ni configuración que permita saltarse la verificación: el mismo build se comporta igual en todos los entornos y solo la API decide si una cuenta nace verificada.
- **S-05** — La política de contenido de 004 RF-12 y 005 RF-09 no cambia: las páginas nuevas usan el mismo widget de Turnstile y no cargan recursos nuevos.

## Preguntas abiertas

_(Sin preguntas abiertas.)_

## Clarificaciones

- **2026-12-19** — ¿La verificación se hace al cargar la página o con un botón? → Con un botón, para que los escáneres de enlaces del correo no gasten el token. Además, así ningún efecto pide datos a la API (CONSTITUTION VI.6). Se descarta verificar al cargar (RF-02).
- **2026-12-20** — ¿Se pueden abrir las páginas con una sesión abierta? → Opción A: `/verify-email` y `/reset-password` siempre, porque llegan desde un enlace del email (restablecer cierra la sesión local y lleva al inicio de sesión). `/forgot-password` y `/resend-verification` solo sin sesión, como el inicio de sesión. Se descartan abrir las cuatro siempre y las cuatro solo sin sesión (RF-11, RF-14, RF-23).
- **2026-12-20** — ¿Los formularios para pedir un enlace van en páginas propias o dentro del inicio de sesión? → En páginas propias, con un Turnstile cada una, y el inicio de sesión solo enlaza a ellas. Se descarta meterlos en el inicio de sesión: serían dos widgets en una pantalla, sin URL propia y con más estados en el formulario (RF-07, RF-16, RF-17).
- **2026-12-20** — ¿Cómo se indica cuánto falta para desbloquear? → Con la cabecera `Retry-After`, en minutos redondeados hacia arriba y con texto propio. Sin cabecera, un texto genérico. Se descartan mostrar el `message` de la API (el texto visible saldría de `texts/`) y un texto sin tiempo (RF-18, RF-19).
- **2026-12-20** — ¿Qué aviso se ve tras el registro? → Uno único, con un enlace para pedir otro email, porque la API no distingue «enviado», «envío fallido» ni «verificada sola en desarrollo» salvo por el texto del `message`. Se descartan mostrar el `message` de la API y pedir un campo nuevo a la API (RF-21).
- **2026-12-20** — ¿Cómo se prueba un enlace válido si las E2E no reciben emails? → E2E contra la API real para todo lo demás. El enlace válido se prueba con Jest (API simulada) y en la guía manual. Se descartan simular la API en Playwright y reducir las E2E a los formularios (S-03, CE-03).

## Registro de cambios

- **2026-12-20** — Creación del borrador a petición del usuario, con las 6 clarificaciones resueltas (2026-12-19 y 2026-12-20). Modifica 001 RF-01 (RF-21), 001 RF-05 (RF-18, RF-19) y 001 RF-39 (RF-20). Sin preguntas abiertas; pendiente de la aprobación del usuario. Estado → *Borrador*.
- **2026-12-20** — A petición del usuario: en producción los emails deben verificarse. Se añade S-06 (verificación obligatoria en producción, garantizada por API-006 RF-40, sin ningún interruptor en el front) y se cita en el caso límite de la verificación automática. Sin cambios en los RF. Estado → *Borrador*.
- **2026-12-20** — Spec aprobada por el usuario (RF-01 a RF-23). Estado → *Aprobada*.
- **2026-12-20** — Las tareas T001 a T015 están hechas y cada RF tiene su test (Jest y E2E). La guía manual QS-F01 a QS-F05 se ha ejecutado con emails reales. Sin cambios en los RF. Estado → *Implementada*, a petición del usuario.
