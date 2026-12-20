import { linkEmail } from '../link-email-state.util';

describe('linkEmail', () => {
  it('RF-10 (006): devuelve el email del estado de navegación', () => {
    expect(linkEmail({ email: 'ana@example.com' })).toBe('ana@example.com');
  });

  it.each([null, undefined, 'ana@example.com', { email: 3 }, {}])('RF-10 (006): sin email válido, vacío (%o)', (state) => {
    expect(linkEmail(state)).toBe('');
  });
});
