import { z } from 'zod';

import { REASON_EXPIRED } from '@shared/router/routes.constants';

// Estado de navegación con el que se abre el inicio de sesión: aviso y, si se conoce, el email ya escrito. Llega
// como unknown y se valida (CONSTITUTION IV.2). No viaja en la URL: un enlace compartido no muestra el aviso (plan
// 006, D-5)
const loginStateSchema = z.object({
  // Cuenta creada (spec 006 RF-21), email verificado (RF-04), contraseña restablecida (RF-14) o cambiada (RF-20) y
  // cuenta borrada (spec 007 RF-01)
  notice: z.enum(['registered', 'verified', 'passwordReset', 'passwordChanged', 'accountDeleted']),
  email: z.string().optional(),
});

export type LoginState = z.infer<typeof loginStateSchema>;
export type LoginStateNotice = LoginState['notice'];

// La sesión caducada (001 RF-07) llega en la URL porque la pone la ruta protegida junto a returnTo
export type LoginNotice = LoginStateNotice | 'expired' | null;

interface LoginEntry {
  email: string;
  notice: LoginNotice;
}

// Email ya escrito y aviso con el que se abre el inicio de sesión
export function loginEntry(state: unknown, reason: string | null): LoginEntry {
  const parsed = loginStateSchema.safeParse(state);
  if (parsed.success) return { email: parsed.data.email ?? '', notice: parsed.data.notice };
  return { email: '', notice: reason === REASON_EXPIRED ? 'expired' : null };
}
