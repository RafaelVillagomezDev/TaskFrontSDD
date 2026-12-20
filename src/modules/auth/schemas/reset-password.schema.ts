import { z } from 'zod';

import { newAccountPassword } from './auth-fields.schema';

// Contraseña nueva del restablecimiento (spec 006 RF-13, RF-22; API-002 RF-04)
export const resetPasswordSchema = z.object({ newPassword: newAccountPassword });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
