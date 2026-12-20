import { z } from 'zod';

// Estado de navegación hacia /resend-verification y /forgot-password con el email ya escrito (spec 006 RF-10). El
// email nunca va en la URL. Llega como unknown y se valida
const linkEmailStateSchema = z.object({ email: z.string() });

export type LinkEmailState = z.infer<typeof linkEmailStateSchema>;

export function linkEmail(state: unknown): string {
  const parsed = linkEmailStateSchema.safeParse(state);
  return parsed.success ? parsed.data.email : '';
}
