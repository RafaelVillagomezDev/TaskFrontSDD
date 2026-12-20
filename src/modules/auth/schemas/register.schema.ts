import { z } from 'zod';

import { AUTH_TEXTS } from '../texts/auth.texts';
import { NAME_MAX_LENGTH } from './auth.constants';
import { accountEmail, newAccountPassword } from './auth-fields.schema';

const { validation } = AUTH_TEXTS;

// Registro con las reglas de RF-46, las mismas que la API (API-002 RF-02 a RF-05)
export const registerSchema = z.object({
  email: accountEmail,
  password: newAccountPassword,
  name: z.string().trim().max(NAME_MAX_LENGTH, validation.nameTooLong).optional(),
});

export type RegisterValues = z.infer<typeof registerSchema>;
