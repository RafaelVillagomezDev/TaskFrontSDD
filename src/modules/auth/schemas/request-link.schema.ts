import { z } from 'zod';

import { accountEmail } from './auth-fields.schema';

// Pedir otro enlace de verificación o de recuperación (spec 006 RF-07, RF-22): solo el email
export const requestLinkSchema = z.object({ email: accountEmail });

export type RequestLinkValues = z.infer<typeof requestLinkSchema>;
