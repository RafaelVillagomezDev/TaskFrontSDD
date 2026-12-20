import { requestLinkSchema } from '../request-link.schema';

function emailOfLength(length: number): string {
  const local = 'a'.repeat(10);
  return `${local}@${'b'.repeat(length - local.length - '@.com'.length)}.com`;
}

function emailError(email: string): string | undefined {
  const result = requestLinkSchema.safeParse({ email });
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe('RF-22 (006): requestLinkSchema', () => {
  it('RF-22: acepta un email válido y lo recorta', () => {
    expect(requestLinkSchema.parse({ email: '  ana@example.com ' })).toEqual({ email: 'ana@example.com' });
  });

  it('RF-22: el email es obligatorio, también si solo tiene espacios', () => {
    expect(emailError('')).toBe('Escribe tu email.');
    expect(emailError('   ')).toBe('Escribe tu email.');
  });

  it('RF-22: con formato de email', () => {
    expect(emailError('ana@')).toBe('Escribe un email válido, como ana@ejemplo.com.');
  });

  it('RF-22: acepta 254 caracteres y rechaza 255', () => {
    expect(emailError(emailOfLength(254))).toBeUndefined();
    expect(emailError(emailOfLength(255))).toBe('El email no puede tener más de 254 caracteres.');
  });
});
