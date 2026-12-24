import { z } from 'zod';

// Lo escrito en el registro al abrir una página legal, guardado en el estado de navegación de su entrada del
// historial para recuperarlo al volver atrás (spec 008 RF-02; plan D-5). Llega como unknown y se valida
// (CONSTITUTION IV.2). La contraseña nunca se guarda
const registerDraftSchema = z.object({ email: z.string(), name: z.string() });

export type RegisterDraft = z.infer<typeof registerDraftSchema>;

const EMPTY_DRAFT: RegisterDraft = { email: '', name: '' };

export function registerDraft(state: unknown): RegisterDraft {
  const parsed = registerDraftSchema.safeParse(state);
  return parsed.success ? parsed.data : EMPTY_DRAFT;
}

// Un clic con modificadores o con otro botón abre otra pestaña: el registro sigue montado y no hay nada que guardar
export function opensInSameTab(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
