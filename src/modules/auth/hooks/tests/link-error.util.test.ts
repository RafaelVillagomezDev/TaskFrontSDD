import { isInvalidLinkError } from '../link-error.util';

describe('isInvalidLinkError', () => {
  it('RF-05, RF-15 (006): INVALID_EMAIL_TOKEN y VALIDATION_ERROR en token invalidan el enlace', () => {
    expect(isInvalidLinkError({ code: 'INVALID_EMAIL_TOKEN', invalidFields: [] })).toBe(true);
    expect(isInvalidLinkError({ code: 'VALIDATION_ERROR', invalidFields: ['token'] })).toBe(true);
  });

  it('RF-15 (006): otros errores no invalidan el enlace', () => {
    expect(isInvalidLinkError({ code: 'VALIDATION_ERROR', invalidFields: ['newPassword'] })).toBe(false);
    expect(isInvalidLinkError({ code: 'NETWORK_ERROR', invalidFields: [] })).toBe(false);
  });
});
