// Textos visibles del módulo auth (AGENTS.md §4, spec RNF-01)
export const AUTH_TEXTS = {
  login: {
    title: 'Iniciar sesión',
    submit: 'Entrar',
    submitting: 'Entrando…',
    noAccount: '¿Aún no tienes cuenta?',
    toRegister: 'Crear una cuenta',
    // Avisos con los que se abre (spec 006 RF-04, RF-14, RF-20, RF-21; 001 RF-07). Cada texto va en un objeto: un
    // literal junto a una clave «password…» parece una credencial (S2068)
    notices: {
      registered: { message: 'Cuenta creada. Revisa tu email y abre el enlace para verificarla. ¿No te llega?' },
      verified: { message: 'Email verificado. Ya puedes iniciar sesión.' },
      passwordReset: { message: 'Contraseña restablecida. Inicia sesión con la nueva.' },
      passwordChanged: { message: 'Contraseña cambiada. Inicia sesión con la nueva.' },
      // spec 007 RF-01: «Te enviaremos» porque el front no sabe si el email ha salido (API-007 RF-03, RF-04)
      accountDeleted: { message: 'Tu cuenta y todos sus datos se han eliminado. Te enviaremos un email para confirmarlo.' },
      expired: { message: 'Tu sesión ha caducado. Inicia sesión de nuevo.' },
    },
    // spec 006 RF-16
    forgotPassword: '¿Olvidaste tu contraseña?',
  },
  register: {
    title: 'Crear cuenta',
    submit: 'Crear cuenta',
    submitting: 'Creando cuenta…',
    hasAccount: '¿Ya tienes cuenta?',
    toLogin: 'Iniciar sesión',
    // spec 008 RF-01: los enlaces van debajo, fuera de la frase
    legal:
      'Al pulsar «Crear cuenta», aceptas las Condiciones de uso de Kompitu y confirmas que has leído cómo tratamos tus datos.',
  },
  // Enlaces del email (spec 006)
  links: {
    // RF-05, RF-12, RF-17, RF-21: enlace a pedir otro email
    requestAnother: 'Pedir otro enlace',
    requestAnotherShort: 'Pide otro enlace',
    backToLogin: 'Volver a iniciar sesión',
    // Caduca a los 10 minutos (API-006 RF-23)
    expiresSoon: 'El enlace caduca en 10 minutos.',
  },
  // spec 006 RF-01 a RF-06
  verifyEmail: {
    title: 'Verifica tu email',
    intro: 'Pulsa el botón para confirmar que este email es tuyo.',
    submit: 'Verificar email',
    submitting: 'Verificando…',
  },
  // spec 006 RF-07 a RF-09: un formulario por tipo de enlace
  requestLink: {
    resend: {
      title: 'Reenviar email de verificación',
      intro: 'Escribe el email con el que te registraste y te enviaremos otro enlace.',
      sent: 'Si el email pertenece a una cuenta pendiente de verificar, recibirás un enlace en unos minutos.',
    },
    forgot: {
      title: 'Recuperar contraseña',
      intro: 'Escribe el email de tu cuenta y te enviaremos un enlace para elegir otra contraseña.',
      sent: 'Si el email pertenece a una cuenta, recibirás un enlace para restablecer la contraseña en unos minutos.',
    },
    submit: 'Enviar enlace',
    submitting: 'Enviando…',
  },
  // spec 006 RF-12 a RF-15
  resetPassword: {
    title: 'Elige una contraseña nueva',
    submit: 'Guardar contraseña',
    submitting: 'Guardando…',
  },
  // Las contraseñas agrupan sus textos en objetos: un literal junto a una clave «password» parece una credencial
  fields: {
    email: 'Email',
    password: { label: 'Contraseña', help: 'Entre 12 y 128 caracteres.' },
    newPassword: { label: 'Contraseña nueva' },
    name: 'Nombre (opcional)',
  },
  // Mensajes de validación bajo cada campo (RF-02, RF-46)
  validation: {
    emailRequired: 'Escribe tu email.',
    emailInvalid: 'Escribe un email válido, como ana@ejemplo.com.',
    emailTooLong: 'El email no puede tener más de 254 caracteres.',
    password: {
      required: 'Escribe tu contraseña.',
      tooShort: 'La contraseña debe tener al menos 12 caracteres.',
      tooLong: 'La contraseña no puede tener más de 128 caracteres.',
    },
    nameTooLong: 'El nombre no puede tener más de 100 caracteres.',
  },
  // Comprobación de Cloudflare Turnstile (spec 005 RF-03, RF-06, RNF-01). Los rechazos de la API usan los
  // mensajes de TURNSTILE_FAILED y TURNSTILE_UNAVAILABLE de errors.texts.ts (RF-08, RF-13)
  turnstile: {
    required: 'Completa la comprobación de seguridad.',
    loadFailed: 'No se ha podido cargar la comprobación de seguridad. Recarga la página para intentarlo de nuevo.',
    // Estado anunciado a los lectores de pantalla
    status: {
      loading: 'Cargando la comprobación de seguridad…',
      ready: 'Comprobación de seguridad pendiente.',
      solved: 'Comprobación completada.',
      error: 'La comprobación de seguridad no está disponible.',
    },
  },
  logout: 'Cerrar sesión',
};
