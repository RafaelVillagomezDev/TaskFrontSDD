import type { ApiErrorCode } from '@shared/api/api-error.util';

// Un mensaje por cada código de error, en español y sin el código técnico (spec RF-41, RNF-01)
export const ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  ROUTE_NOT_FOUND: 'No se ha encontrado lo que buscabas. Vuelve a intentarlo desde el menú.',
  INVALID_CSRF_TOKEN: 'Tu sesión necesita actualizarse. Recarga la página e inténtalo de nuevo.',
  MISSING_TOKEN: 'Tienes que iniciar sesión para continuar.',
  INVALID_TOKEN: 'Tu sesión ya no es válida. Inicia sesión de nuevo.',
  TOKEN_EXPIRED: 'Tu sesión ha caducado. Inicia sesión de nuevo.',
  INVALID_REFRESH_TOKEN: 'Tu sesión ya no es válida. Inicia sesión de nuevo.',
  SESSION_EXPIRED: 'Tu sesión ha caducado. Inicia sesión de nuevo.',
  INVALID_CLIENT_TIME: 'La hora de tu dispositivo no es correcta. Revisa la fecha, la hora y la zona horaria.',
  INVALID_TIMEZONE: 'La zona horaria de tu dispositivo no es correcta. Revisa la fecha, la hora y la zona horaria.',
  VALIDATION_ERROR: 'Revisa los campos marcados.',
  // Sin Retry-After (spec 006 RF-19); con él, tooManyAttemptsIn (RF-18)
  TOO_MANY_ATTEMPTS: 'Demasiados intentos fallidos. Espera unos minutos antes de volver a intentarlo.',
  INVALID_CREDENTIALS: 'El email o la contraseña no son correctos.',
  WRONG_PASSWORD: 'La contraseña no es correcta.',
  EMAIL_ALREADY_REGISTERED: 'Ya existe una cuenta con este email.',
  TASK_NOT_FOUND: 'Esta tarea ya no existe. Puede que se eliminara desde otra pestaña.',
  DAY_CLOSED: 'Ese día ya está cerrado: sus tareas no se pueden cambiar.',
  DAY_NOT_STARTED: 'Solo puedes completar tareas de hoy.',
  POMODORO_NOT_FOUND: 'Esta sesión ya no existe o no es tuya.',
  POMODORO_TASK_NOT_FOUND: 'Alguna de las tareas ya no existe o ya no está en espera. Revisa la lista.',
  POMODORO_ALREADY_ACTIVE: 'Ya tienes una sesión en marcha. Termínala antes de empezar otra.',
  POMODORO_TASK_LIMIT: 'Una sesión puede tener como máximo 20 tareas.',
  INVALID_POMODORO_STATE: 'La sesión ha cambiado (puede que desde otra pestaña). Te mostramos cómo está ahora.',
  POMODORO_TASK_IN_SESSION: 'Esta tarea está en la sesión en marcha: quítala de la sesión antes de borrarla.',
  POMODORO_TASK_NOT_IN_SESSION: 'Solo puedes completar las tareas de la sesión en marcha.',
  POMODORO_TASK_COMPLETED: 'No puedes quitar una tarea completada: desmárcala antes.',
  // Comprobación de Cloudflare Turnstile en el acceso (spec 005 RF-08, RF-13)
  TURNSTILE_FAILED: 'No hemos podido comprobar que eres una persona. Inténtalo de nuevo.',
  TURNSTILE_UNAVAILABLE: 'El servicio de verificación no responde. Inténtalo de nuevo en unos minutos.',
  // Verificación del email y enlaces (spec 006 RF-05, RF-17). Las pantallas que los usan muestran además sus enlaces
  EMAIL_NOT_VERIFIED: 'Tienes que verificar tu email antes de iniciar sesión. Revisa tu correo.',
  INVALID_EMAIL_TOKEN: 'El enlace no es válido o ha caducado.',
  INTERNAL_ERROR: 'Algo ha fallado. Inténtalo de nuevo en unos segundos.',
  NETWORK_ERROR: 'No hay conexión con el servidor. Comprueba tu conexión e inténtalo de nuevo.',
};

// Bloqueo con el tiempo que falta (spec 006 RF-18): «1 minuto» en singular
export function tooManyAttemptsIn(minutes: number): string {
  const unit = minutes === 1 ? 'minuto' : 'minutos';
  return `Demasiados intentos fallidos. Podrás volver a intentarlo en ${String(minutes)} ${unit}.`;
}

// Bajo un campo que rechaza la API: el formulario ya valida sus reglas, así que solo se ve si la API y el
// cliente dejan de coincidir (RF-41)
export const INVALID_FIELD_MESSAGE = 'Revisa este campo.';
