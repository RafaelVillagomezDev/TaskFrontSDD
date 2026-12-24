import { opensInSameTab, registerDraft } from '../register-draft.util';

const CLICK = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

describe('registerDraft', () => {
  it('RF-02 (008): recupera el email y el nombre guardados en el estado de navegación', () => {
    expect(registerDraft({ email: 'ana@example.com', name: 'Ana' })).toEqual({ email: 'ana@example.com', name: 'Ana' });
  });

  it.each([null, undefined, 'texto', { email: 'ana@example.com' }, { email: 1, name: 'Ana' }])(
    'RF-02 (008): un estado que no es un borrador (%p) deja el formulario vacío',
    (state) => {
      expect(registerDraft(state)).toEqual({ email: '', name: '' });
    },
  );
});

describe('opensInSameTab', () => {
  it('RF-02 (008): solo el clic principal sin modificadores navega en la misma pestaña', () => {
    expect(opensInSameTab(CLICK)).toBe(true);
    expect(opensInSameTab({ ...CLICK, button: 1 })).toBe(false);
    expect(opensInSameTab({ ...CLICK, metaKey: true })).toBe(false);
    expect(opensInSameTab({ ...CLICK, ctrlKey: true })).toBe(false);
    expect(opensInSameTab({ ...CLICK, shiftKey: true })).toBe(false);
    expect(opensInSameTab({ ...CLICK, altKey: true })).toBe(false);
  });
});
