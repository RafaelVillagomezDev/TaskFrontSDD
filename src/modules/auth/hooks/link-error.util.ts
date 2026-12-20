import type { ApiError } from '@shared/api/api-error.util';

// El enlace ya no sirve: token usado, caducado o inventado (INVALID_EMAIL_TOKEN) o mal formado (VALIDATION_ERROR
// en `token`, API-006 RF-28). La página cambia a «El enlace no es válido» (spec 006 RF-05, RF-15)
export function isInvalidLinkError({ code, invalidFields }: ApiError): boolean {
  return code === 'INVALID_EMAIL_TOKEN' || (code === 'VALIDATION_ERROR' && invalidFields.includes('token'));
}
