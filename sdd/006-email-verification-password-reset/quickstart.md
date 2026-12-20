# Quickstart: Verificación del email y recuperación de la contraseña — guía manual del frontend

Pruebas a mano de lo que las E2E no cubren (plan 006, D-7). La API de desarrollo verifica las cuentas al registrarlas y las E2E no leen emails, así que solo usan tokens inventados. Los **enlaces válidos** se prueban con Jest (`verify-email.page.test.tsx`, `reset-password.page.test.tsx`) y con esta guía, con emails reales.

## Preparación

- TaskApiSDD con la funcionalidad 006 levantada en `http://localhost:3000`, su migración aplicada y `RESEND_API_KEY` en su `.env.dev`. Sigue la *Preparación* de `../TaskApiSDD/sdd/006-email-verification-password-reset/quickstart.md`.
- El frontend levantado: `docker compose -f docker-compose.dev.yml up --build -d` → `http://localhost:5173`.
- Los enlaces llevan el origen de `CORS_ORIGIN` de la API, que en desarrollo es `http://localhost:5173`: se abren en este frontend.
- Usa tu propio buzón, con un alias por prueba (`nombre+f01@gmail.com`).

## QS-F01 — Verificar el email con un enlace real (RF-01 a RF-04, RNF-01)

La API de desarrollo crea las cuentas ya verificadas. Para recibir un enlace de verificación, registra la cuenta con la API temporal del puerto 3002 (`EMAIL_AUTO_VERIFY=false`) de la guía de la API (QS-01). Usa la función `register` de esa guía. Comparte la base de datos con la API del puerto 3000, a la que llama el frontend.

1. En el repo de la API: `temp_api qs006-noverify -e EMAIL_AUTO_VERIFY=false` y `register nombre+f01@gmail.com`.
2. En `http://localhost:5173/login`, entra con ese email y `correct horse battery`.
   - **Esperado:** el mensaje «Tienes que verificar tu email antes de iniciar sesión…» y el enlace «Pedir otro enlace» (RF-17).
3. Abre el enlace del email.
   - **Esperado:** «Verifica tu email» con el botón «Verificar email». La barra de direcciones muestra `/verify-email`, sin `#token=` (RNF-01). No se ha enviado nada todavía (RF-02).
4. Pulsa «Verificar email».
   - **Esperado:** el inicio de sesión con «Email verificado. Ya puedes iniciar sesión.» (RF-04).
5. Inicia sesión: llegas al tablero.
6. Vuelve a abrir el mismo enlace y pulsa el botón.
   - **Esperado:** «El enlace no es válido o ha caducado.» y «Pedir otro enlace» (RF-05).

Al terminar: `docker stop qs006-noverify`.

## QS-F02 — Reenviar la verificación (RF-07 a RF-10)

1. Con la API temporal de QS-F01, registra `nombre+f02@gmail.com`.
2. En el inicio de sesión, provoca `EMAIL_NOT_VERIFIED` y pulsa «Pedir otro enlace».
   - **Esperado:** «Reenviar email de verificación» con el email ya escrito (RF-10).
3. Pulsa «Enviar enlace».
   - **Esperado:** el mensaje que no revela si la cuenta existe (RF-09). Llega un email nuevo, y el enlace del primero deja de valer.
4. Abre el enlace nuevo y verifica, como en QS-F01.

## QS-F03 — Restablecer la contraseña con un enlace real (RF-12 a RF-14, RF-16)

1. Registra `nombre+f03@gmail.com` desde `/register` (la API de desarrollo la verifica sola). Inicia sesión en dos navegadores, A y B.
2. En una ventana privada, abre el inicio de sesión y escribe el email. Pulsa «¿Olvidaste tu contraseña?».
   - **Esperado:** «Recuperar contraseña» con el email escrito (RF-16, RF-10).
3. Envía el formulario y abre el enlace del email en el navegador A, donde la sesión sigue abierta.
   - **Esperado:** «Elige una contraseña nueva», sin `#token=` en la URL, aunque haya sesión (RF-23).
4. Escribe una contraseña nueva de 12 caracteres o más y guarda.
   - **Esperado:** el inicio de sesión con «Contraseña restablecida. Inicia sesión con la nueva.». La sesión de A se ha cerrado (RF-14).
5. En el navegador B, haz cualquier acción.
   - **Esperado:** acaba en el inicio de sesión: la API cerró todas las sesiones.
6. Entra con la contraseña nueva.

## QS-F04 — Bloqueo con minutos (RF-18)

1. Con la cuenta de QS-F03, falla la contraseña 5 veces seguidas en el inicio de sesión.
   - **Esperado:** «Demasiados intentos fallidos. Podrás volver a intentarlo en 15 minutos.» (o los minutos que queden), nunca «unos minutos». Si sale «unos minutos», la API no está exponiendo `Retry-After` por CORS (API T047).
2. Pide un enlace de recuperación y restablece la contraseña.
   - **Esperado:** el inicio de sesión vuelve a funcionar en el acto, porque restablecer desbloquea.

## QS-F05 — Cambiar la contraseña cierra la sesión (RF-20)

1. Con una sesión abierta, ve a *Cuenta* y cambia la contraseña.
   - **Esperado:** el inicio de sesión con «Contraseña cambiada. Inicia sesión con la nueva.».
2. Pulsa *Atrás* en el navegador.
   - **Esperado:** no vuelves a *Cuenta* con la sesión abierta.

## Registro de ejecuciones

| Fecha | QS | Resultado | Notas |
| :--- | :--- | :--- | :--- |
| 2026-12-20 | QS-F01 | ✅ | Email real con un alias del buzón del responsable; API temporal en el 3002 con `EMAIL_AUTO_VERIFY=false` |
| 2026-12-20 | QS-F02 | ✅ | Navegador manejado con Playwright MCP; enlaces pegados por el responsable. El enlace del reenvío verifica la cuenta |
| 2026-12-20 | QS-F03 | ✅ | El enlace se abre con la sesión A abierta; tras guardar, A acaba en el inicio de sesión con el aviso, B (sesión por API) recibe `401` y se entra con la contraseña nueva. Destapó un selector que devolvía un objeto nuevo en cada llamada (warning de react-redux), corregido |
| 2026-12-20 | QS-F05 | ✅ | Aviso «Contraseña cambiada…»; *Atrás* acaba en el inicio de sesión, sin sesión |
| 2026-12-20 | QS-F04 | ✅ | Al 6.º intento: «Podrás volver a intentarlo en 15 minutos.» (`Retry-After` legible por CORS); restablecer la contraseña desbloquea en el acto |
| | | | |
