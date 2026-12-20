import { z } from 'zod';

import { AUTH_TEXTS } from '../texts/auth.texts';
import { EMAIL_MAX_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from './auth.constants';

const { validation } = AUTH_TEXTS;

// Email recortado y obligatorio (RF-46). El formato se valida con pipe solo si lo anterior pasa,
// así cada campo muestra un único error: primero el más útil
export const requiredEmail = z.string().trim().min(1, validation.emailRequired);

export const emailFormat = z.email(validation.emailInvalid);

// Contraseña obligatoria; nunca se recorta (RF-46)
export const requiredPassword = z.string().min(1, validation.password.required);

// Email de una cuenta (registro y enlaces de la spec 006 RF-22): obligatorio, máximo 254 y con formato
export const accountEmail = requiredEmail.max(EMAIL_MAX_LENGTH, validation.emailTooLong).pipe(emailFormat);

// Contraseña nueva de una cuenta (registro y restablecimiento de la spec 006 RF-22): de 12 a 128, sin recortar
export const newAccountPassword = requiredPassword
  .min(PASSWORD_MIN_LENGTH, validation.password.tooShort)
  .max(PASSWORD_MAX_LENGTH, validation.password.tooLong);
