import { z } from 'zod';

import { ERROR_MESSAGES, tooManyAttemptsIn } from '@shared/texts/errors.texts';
import { apiErrorEnvelopeSchema } from './api-envelope.schema';

// Códigos de error de TaskApiSDD (API-001, API-002, API-004, API-005 y API-006) más los del propio cliente: sin red o respuesta inesperada
export type ApiErrorCode =
  | 'ROUTE_NOT_FOUND'
  | 'INVALID_CSRF_TOKEN'
  | 'MISSING_TOKEN'
  | 'INVALID_TOKEN'
  | 'TOKEN_EXPIRED'
  | 'INVALID_REFRESH_TOKEN'
  | 'SESSION_EXPIRED'
  | 'INVALID_CLIENT_TIME'
  | 'INVALID_TIMEZONE'
  | 'VALIDATION_ERROR'
  | 'TOO_MANY_ATTEMPTS'
  | 'INVALID_CREDENTIALS'
  | 'WRONG_PASSWORD'
  | 'EMAIL_ALREADY_REGISTERED'
  | 'TASK_NOT_FOUND'
  | 'DAY_CLOSED'
  | 'DAY_NOT_STARTED'
  | 'POMODORO_NOT_FOUND'
  | 'POMODORO_TASK_NOT_FOUND'
  | 'POMODORO_ALREADY_ACTIVE'
  | 'POMODORO_TASK_LIMIT'
  | 'INVALID_POMODORO_STATE'
  | 'POMODORO_TASK_IN_SESSION'
  | 'POMODORO_TASK_NOT_IN_SESSION'
  | 'POMODORO_TASK_COMPLETED'
  | 'TURNSTILE_FAILED'
  | 'TURNSTILE_UNAVAILABLE'
  | 'EMAIL_NOT_VERIFIED'
  | 'INVALID_EMAIL_TOKEN'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR';

export const API_ERROR_CODES: readonly ApiErrorCode[] = [
  'ROUTE_NOT_FOUND',
  'INVALID_CSRF_TOKEN',
  'MISSING_TOKEN',
  'INVALID_TOKEN',
  'TOKEN_EXPIRED',
  'INVALID_REFRESH_TOKEN',
  'SESSION_EXPIRED',
  'INVALID_CLIENT_TIME',
  'INVALID_TIMEZONE',
  'VALIDATION_ERROR',
  'TOO_MANY_ATTEMPTS',
  'INVALID_CREDENTIALS',
  'WRONG_PASSWORD',
  'EMAIL_ALREADY_REGISTERED',
  'TASK_NOT_FOUND',
  'DAY_CLOSED',
  'DAY_NOT_STARTED',
  'POMODORO_NOT_FOUND',
  'POMODORO_TASK_NOT_FOUND',
  'POMODORO_ALREADY_ACTIVE',
  'POMODORO_TASK_LIMIT',
  'INVALID_POMODORO_STATE',
  'POMODORO_TASK_IN_SESSION',
  'POMODORO_TASK_NOT_IN_SESSION',
  'POMODORO_TASK_COMPLETED',
  'TURNSTILE_FAILED',
  'TURNSTILE_UNAVAILABLE',
  'EMAIL_NOT_VERIFIED',
  'INVALID_EMAIL_TOKEN',
  'INTERNAL_ERROR',
  'NETWORK_ERROR',
];

export interface ApiError {
  code: ApiErrorCode;
  // Campos que rechazó la API (details de VALIDATION_ERROR). Su texto no se conserva: es el genérico de la
  // validación de la API y puede ser técnico, así que cada formulario muestra el suyo (RF-41)
  invalidFields: string[];
  // Segundos de Retry-After en TOO_MANY_ATTEMPTS, si la API los envía y el navegador deja leerlos (spec 006 RF-18)
  retryAfterSeconds?: number;
}

// Forma de los errores de fetchBaseQuery de RTK Query
const httpErrorSchema = z.object({ status: z.number(), data: z.unknown() });
const fetchErrorSchema = z.object({ status: z.literal('FETCH_ERROR') });
// La consulta base copia Retry-After a los datos del error (plan 006, D-2)
const retryAfterSchema = z.object({ retryAfter: z.coerce.number().int().positive() });
const SECONDS_PER_MINUTE = 60;

function isApiErrorCode(value: string): value is ApiErrorCode {
  return API_ERROR_CODES.some((code) => code === value);
}

export function toApiError(error: unknown): ApiError {
  if (fetchErrorSchema.safeParse(error).success) {
    return { code: 'NETWORK_ERROR', invalidFields: [] };
  }
  const http = httpErrorSchema.safeParse(error);
  const envelope = http.success ? apiErrorEnvelopeSchema.safeParse(http.data.data) : null;
  if (envelope?.success !== true || !isApiErrorCode(envelope.data.error.code)) {
    return { code: 'INTERNAL_ERROR', invalidFields: [] };
  }
  const details = envelope.data.error.details ?? [];
  const apiError: ApiError = { code: envelope.data.error.code, invalidFields: details.map((detail) => detail.field) };
  const retryAfter = retryAfterSchema.safeParse(http.success ? http.data.data : undefined);
  return retryAfter.success ? { ...apiError, retryAfterSeconds: retryAfter.data.retryAfter } : apiError;
}

// Mensaje en español propio de cada código, sin mostrar el código técnico (RF-41)
export function errorMessage(code: ApiErrorCode): string {
  return ERROR_MESSAGES[code];
}

// Mensaje de un error concreto: TOO_MANY_ATTEMPTS con los minutos que faltan, redondeados hacia arriba, si llegan
// en Retry-After; sin ellos, su texto genérico (spec 006 RF-18, RF-19)
export function apiErrorMessage({ code, retryAfterSeconds }: ApiError): string {
  if (code !== 'TOO_MANY_ATTEMPTS' || retryAfterSeconds === undefined) return errorMessage(code);
  return tooManyAttemptsIn(Math.ceil(retryAfterSeconds / SECONDS_PER_MINUTE));
}
