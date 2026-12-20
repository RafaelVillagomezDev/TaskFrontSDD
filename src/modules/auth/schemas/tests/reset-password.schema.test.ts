import { resetPasswordSchema } from '../reset-password.schema';

function passwordError(newPassword: string): string | undefined {
  const result = resetPasswordSchema.safeParse({ newPassword });
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe('RF-22 (006): resetPasswordSchema', () => {
  it('RF-22: obligatoria', () => {
    expect(passwordError('')).toBe('Escribe tu contraseña.');
  });

  it('RF-22: acepta 12 y 128 caracteres; rechaza 11 y 129', () => {
    expect(passwordError('a'.repeat(12))).toBeUndefined();
    expect(passwordError('a'.repeat(128))).toBeUndefined();
    expect(passwordError('a'.repeat(11))).toBe('La contraseña debe tener al menos 12 caracteres.');
    expect(passwordError('a'.repeat(129))).toBe('La contraseña no puede tener más de 128 caracteres.');
  });

  it('RF-22: nunca recorta los espacios', () => {
    expect(resetPasswordSchema.parse({ newPassword: '  doce letras  ' }).newPassword).toBe('  doce letras  ');
  });
});
