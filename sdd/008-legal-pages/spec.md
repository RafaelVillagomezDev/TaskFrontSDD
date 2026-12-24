# Feature: Textos legales del registro y páginas legales (versión portfolio)
Rama: 008-legal-pages · Estado: Implementada · Fecha: 2026-12-24

Depende de TaskApiSDD (solo para describir con verdad qué datos se tratan; esta funcionalidad no llama a la API):
- `../TaskApiSDD/sdd/002-user-accounts/spec.md` (cuenta, cookies de sesión y borrado, «API-002»).
- `../TaskApiSDD/sdd/005-turnstile-bot-protection/spec.md` (Cloudflare Turnstile, «API-005»).
- `../TaskApiSDD/sdd/006-email-verification-password-reset/spec.md` y `007-account-deletion-email/spec.md` (emails con Resend, «API-006», «API-007»).

Los requisitos de esta aplicación se citan como «001 RF-xx» (MVP). **Modifica 001 RF-01** (pantalla de registro), añadiendo el texto legal bajo el botón.

## Contexto y objetivo

Kompitu es un **proyecto personal de portfolio**, sin ánimo de lucro, sin anuncios y sin cobros. Su responsable reside en España y la web se puede visitar desde cualquier país. Hoy el registro no informa de las condiciones de uso ni de cómo se tratan los datos, y no existe ninguna página legal. Cualquiera puede registrarse con su email real, así que se aplica:
- **RGPD, art. 13:** hay que informar al recoger los datos e identificar al responsable.
- **LSSI, art. 22.2:** hay que informar de las cookies.

No se publica el aviso legal completo de la LSSI, art. 10 (NIF y domicilio), porque el sitio no tiene actividad económica (S-04).

Esta funcionalidad añade un texto bajo el botón «Crear cuenta», inspirado en la colocación y el tono del registro de Instagram («Al tocar Enviar… aceptas las Condiciones… Obtén información… en nuestra Política de privacidad… y… Política de cookies»), pero con los componentes y tokens de `DESIGN.md`. También crea tres páginas públicas:
- Condiciones de uso.
- Política de privacidad.
- Sobre Kompitu y cookies.

**Qué trata hoy la aplicación** (fuente de los textos):
- **Cuenta:** email, contraseña (la API solo guarda su hash), nombre visible opcional y fecha de alta.
- **Contenido:** tareas, avisos, sesiones pomodoro, rachas y logros.
- **Cookies:** solo técnicas, `access_token` (15 minutos) y `refresh_token` (7 días, hasta 30 desde el login), ambas `HttpOnly`, `Secure` y `SameSite=Strict` (API-002). El front no guarda nada en `localStorage` ni `sessionStorage` (001 RNF-06) y no usa analítica ni publicidad.
- **Terceros:**
  - Cloudflare Turnstile, que comprueba que quien se registra o inicia sesión es una persona (API-005).
  - Resend, que envía los emails de verificación, recuperación y baja (API-006, API-007).
  - Un proveedor de alojamiento en Francia (Unión Europea).
- **Borrado:** al borrar la cuenta se eliminan todos sus datos (API-002 RF-29).

## Historias de usuario (con prioridad y prueba independiente)

001 RF-01 a RF-08 son transversales y aplican a todas las historias.

### HU-01 — Saber qué acepto al crear la cuenta (P1)
Como persona que se registra, quiero ver junto al botón qué acepto y dónde leer cómo se tratan mis datos, para decidir antes de crear la cuenta.
- **Prueba independiente:** abrir `/register`, comprobar el texto bajo el botón y que cada enlace abre su página.
- **Escenarios:**
  - Dada la pantalla de registro, cuando se muestra, entonces bajo el botón «Crear cuenta» aparece el texto de RF-01 con sus tres enlaces.
  - Dado el texto, cuando el usuario pulsa un enlace, entonces se abre la página correspondiente en la misma pestaña, y al volver atrás encuentra el formulario como lo dejó.
- **RF:** RF-01, RF-02.

### HU-02 — Leer las páginas legales (P1)
Como visitante, con o sin cuenta y desde cualquier país, quiero leer las condiciones, la privacidad y qué es Kompitu en una página clara, para saber quién está detrás y qué derechos tengo.
- **Prueba independiente:** abrir `/terms`, `/privacy` y `/about` sin sesión y con sesión, y comprobar su contenido, su fecha de actualización y la navegación entre ellas.
- **RF:** RF-03 a RF-09.

## Requisitos funcionales (EARS, con ID RF-xx)

### Texto del registro
- **RF-01** — El sistema deberá mostrar bajo el botón «Crear cuenta» del registro el texto «Al pulsar "Crear cuenta", aceptas las Condiciones de uso de Kompitu y confirmas que has leído cómo tratamos tus datos.» y, debajo, tres enlaces a sus páginas: «Condiciones de uso», «Política de privacidad» y «Sobre Kompitu y cookies». Los enlaces van fuera de la frase para medir 44 px en móvil (CONSTITUTION VII). Modifica 001 RF-01.
- **RF-02** — Cuando el usuario abre un enlace legal desde el registro y vuelve atrás, el sistema deberá mostrar el registro sin perder lo escrito, salvo la contraseña. Ver «Casos límite».

### Páginas
- **RF-03** — El sistema deberá servir tres páginas públicas, que se abren con o sin sesión:
  - `/terms`: Condiciones de uso.
  - `/privacy`: Política de privacidad.
  - `/about`: Sobre Kompitu y cookies.
- **RF-04** — Cada página legal deberá mostrar:
  - su título y la fecha de última actualización;
  - enlaces a las otras dos páginas;
  - un enlace para volver a Kompitu, que lleva al tablero si hay sesión y al inicio de sesión si no la hay.
- **RF-05** — La Política de privacidad deberá incluir, con los datos reales de «Contexto»:
  1. Responsable del tratamiento y email de contacto (RF-09).
  2. Datos que se tratan.
  3. Finalidades y base jurídica de cada una:
     - prestar el servicio de la cuenta, por ejecución del contrato (RGPD 6.1.b);
     - enviar los emails de la cuenta, por ejecución del contrato;
     - proteger frente a bots y abusos, por interés legítimo (6.1.f).
  4. Cuánto se conservan: mientras exista la cuenta, que se borra entera con sus datos al darse de baja.
  5. Encargados del tratamiento (Cloudflare, Resend y el alojamiento) y transferencias fuera del Espacio Económico Europeo con su garantía.
  6. Derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad; cómo ejercerlos, y el derecho a reclamar ante la Agencia Española de Protección de Datos o ante la autoridad del país de residencia.
  7. Edad mínima de 14 años (LOPDGDD, art. 7).
  8. Que no se venden datos ni se hacen perfiles ni publicidad.
  9. Cómo se avisa de los cambios.
- **RF-06** — Las Condiciones de uso, breves, deberán incluir:
  1. Objeto: proyecto de demostración gratuito de tareas, avisos, rachas y pomodoro.
  2. Que puede cambiar, perder datos o cerrarse en cualquier momento, sin garantía de continuidad, y que no conviene guardar en él nada importante.
  3. Requisitos de la cuenta: 14 años o más y contraseña bajo custodia del usuario.
  4. Uso aceptable: sin automatizar el registro, sin intentar acceder a cuentas ajenas y sin sobrecargar el servicio.
  5. Que el contenido es del usuario.
  6. Baja en cualquier momento desde «Cuenta».
  7. Suspensión de cuentas que incumplan el uso aceptable.
  8. Cambios en las condiciones.
  9. Ley española, salvo los derechos que la ley del país de residencia reconozca a un consumidor y que no se puedan renunciar.
- **RF-07** — Sobre Kompitu y cookies deberá incluir:
  1. Qué es: proyecto personal de portfolio, sin ánimo de lucro, sin anuncios y sin cobros, con el nombre del responsable y su email de contacto (RF-09).
  2. Propiedad intelectual del sitio.
  3. Una tabla de cookies con su nombre, quién la pone, para qué sirve y cuánto dura: `access_token`, `refresh_token` y las que use Cloudflare Turnstile.
  4. Que todas son técnicas o de seguridad y por eso no piden consentimiento (LSSI, art. 22.2).
  5. Que no hay cookies de analítica ni de publicidad.
- **RF-08** — Las páginas legales deberán estar en español, sin traducción, y se aplican a cualquier visitante sea cual sea su país.
- **RF-09** — Mientras falte un dato del responsable (nombre, email de contacto o proveedor y país del alojamiento), el sistema deberá mostrar en su lugar un marcador visible del tipo «[Pendiente: email de contacto]». Los datos estarán en un único sitio para rellenarlos una sola vez.

## Contrato de la API

Ninguno: esta funcionalidad no llama a la API.

## Requisitos no funcionales (RNF-xx, sin tecnología)

- **RNF-01** — Los textos salen del fichero de textos de su módulo (001 RNF-01).
- **RNF-02** — Las páginas siguen `DESIGN.md`:
  - ancho de lectura cómodo y responsive en los 6 proyectos;
  - un `h1` y títulos `h2` por sección, para navegar con un lector de pantalla;
  - enlaces de 44 px en móvil (CONSTITUTION VII).
- **RNF-03** — El texto del registro tiene la presencia de una nota: tamaño pequeño y tono secundario, por debajo del botón y sin competir con él.
- **RNF-04** — Sin dependencias nuevas.

## Casos límite

- **Volver atrás al registro:** el formulario no se conserva solo, porque la ruta se desmonta. Lo escrito (email y nombre) se conserva; la contraseña no, para no guardarla fuera del campo. Lo concreta el plan.
- **Visitante con sesión:** las páginas se abren igual, y «Volver a Kompitu» lleva al tablero.
- **Ruta legal en una pestaña nueva o desde un enlace compartido:** se abre sin depender del registro.
- **Marcadores sin rellenar en producción:** se ven tal cual. El responsable debe rellenarlos antes de desplegar a `main` (S-02).

## Fuera de alcance

- Traducción a otros idiomas.
- Banner o panel de consentimiento de cookies: no hace falta mientras no haya cookies no exentas.
- Casilla «Acepto»: se informa junto al botón, como en Instagram.
- Guardar la versión de las condiciones aceptada por cada usuario: requeriría cambiar la API.
- Enlaces legales en otras pantallas (inicio de sesión, cuenta, navegación).
- Revisión jurídica profesional de los textos.

## Criterios de éxito (CE-xx)

- **CE-01** — Desde el registro se llega a las tres páginas en un clic.
- **CE-02** — Cada dato que las páginas afirman sobre el tratamiento coincide con lo que hacen la API y el front (sección «Contexto»).
- **CE-03** — Las tres páginas pasan la comprobación responsive en los 6 proyectos de Playwright.

## Supuestos

- **S-01** — Los textos legales son un borrador redactado a partir del comportamiento real de la aplicación. Su revisión jurídica corresponde al responsable del proyecto.
- **S-02** — Los datos del responsable se rellenan después (RF-09). Hasta entonces la funcionalidad puede estar en `dev`, pero no debe desplegarse a producción.
- **S-04** — Proyecto de portfolio sin actividad económica: no es un servicio de la sociedad de la información a efectos de la LSSI, art. 10, así que basta con identificar al responsable con su nombre y un email (RGPD, art. 13.1.a). Si algún día cobra, lleva anuncios o pasa a ser un servicio comercial, hay que añadir el aviso legal completo.
- **S-03** — Cloudflare y Resend tratan datos fuera del EEE con las garantías que publican (Marco de Privacidad de Datos UE-EE. UU. o cláusulas contractuales tipo). El plan comprueba qué cookies usa Turnstile en sus fuentes oficiales.

## Clarificaciones

- **2026-12-24** — ¿Qué es «más información»? → «Sobre Kompitu y cookies», junto a las Condiciones de uso y la Política de privacidad.
- **2026-12-24** — ¿Aviso legal completo? → No: es un proyecto de portfolio, así que versión portfolio con nombre y email del responsable, sin NIF ni domicilio (S-04). Lo ha decidido el responsable del proyecto.
- **2026-12-24** — ¿Datos del responsable? → Nombre: Yandry (solo el nombre de pila, por decisión del responsable). Email de contacto: rafaelvillagomez.dev@gmail.com. Falta el proveedor y país del alojamiento, que lleva marcador visible hasta que lo dé (RF-09).

## Registro de cambios

- **2026-12-24** — Creación a partir de la petición del responsable del proyecto (texto legal en el registro al estilo de Instagram y páginas de privacidad, condiciones y más información, con sede en España y visitantes de cualquier país). Estado → *Borrador*, pendiente de la aprobación del responsable del proyecto.
- **2026-12-24** — Versión portfolio: «Aviso legal y cookies» (`/legal`) pasa a «Sobre Kompitu y cookies» (`/about`), Condiciones más breves de proyecto de demostración y, como datos del responsable, solo nombre, email y alojamiento (S-04).
- **2026-12-24** — Datos del responsable: nombre y email de contacto dados por el responsable del proyecto. Solo queda con marcador el alojamiento.
- **2026-12-24** — Aprobada por el responsable del proyecto. Estado → *Aprobada*.
- **2026-12-24** — RF-01: los enlaces pasan de dentro de la frase a una fila debajo, porque un enlace dentro de un párrafo no llega a los 44 px en móvil. Aprobado por el responsable del proyecto.
- **2026-12-24** — Todas las tareas hechas y cada RF con su test. Estado → *Implementada*. Sigue el marcador del alojamiento (RF-09): rellenarlo antes de desplegar a `main` (S-02).
- **2026-12-24** — Alojamiento: el servidor está en Francia. Se nombra la categoría del destinatario («un proveedor de alojamiento en Francia (Unión Europea)», RGPD, art. 13.1.e), sin el nombre del proveedor. Ya no queda ningún marcador (RF-09).
