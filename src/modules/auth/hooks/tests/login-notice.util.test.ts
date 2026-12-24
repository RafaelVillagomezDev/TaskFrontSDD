import { loginEntry } from '../login-notice.util';

describe('loginEntry', () => {
  it.each(['registered', 'verified', 'passwordReset', 'passwordChanged'] as const)(
    'RF-04, RF-14, RF-20, RF-21 (006): el aviso %s llega en el estado de navegación',
    (notice) => {
      expect(loginEntry({ notice }, null)).toEqual({ email: '', notice });
    },
  );

  it('RF-02 (007): el aviso de cuenta borrada llega solo en el estado de navegación, no en la URL', () => {
    expect(loginEntry({ notice: 'accountDeleted' }, null)).toEqual({ email: '', notice: 'accountDeleted' });
    expect(loginEntry(null, 'accountDeleted')).toEqual({ email: '', notice: null });
  });

  it('RF-21 (006): con el email del registro ya escrito', () => {
    expect(loginEntry({ notice: 'registered', email: 'ana@example.com' }, null)).toEqual({
      email: 'ana@example.com',
      notice: 'registered',
    });
  });

  it('RF-07 (001): la sesión caducada llega en la URL', () => {
    expect(loginEntry(null, 'expired')).toEqual({ email: '', notice: 'expired' });
  });

  it.each([null, 'registered', { notice: 'otro' }, { notice: 'verified', email: 3 }])(
    'un estado desconocido no muestra aviso ni email (%o)',
    (state) => {
      expect(loginEntry(state, null)).toEqual({ email: '', notice: null });
    },
  );
});
