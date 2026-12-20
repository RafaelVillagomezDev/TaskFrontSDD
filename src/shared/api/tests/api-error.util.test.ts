import { API_ERROR_CODES, apiErrorMessage, errorMessage, toApiError } from '../api-error.util';

describe('toApiError', () => {
  it('RF-41: convierte un error de la API en código y campos rechazados, sin el texto técnico', () => {
    const error = toApiError({
      status: 400,
      data: {
        success: false,
        status: 400,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'La petición no es válida.',
          details: [
            { field: 'title', message: 'El título es obligatorio.' },
            { field: 'date', message: 'La fecha no es válida.' },
          ],
        },
      },
    });
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.invalidFields).toEqual(['title', 'date']);
    expect(JSON.stringify(error)).not.toContain('obligatorio');
  });

  it('RF-44: un fallo de red se trata como NETWORK_ERROR', () => {
    expect(toApiError({ status: 'FETCH_ERROR', error: 'TypeError: Failed to fetch' }).code).toBe('NETWORK_ERROR');
  });

  it('RF-44: una respuesta fuera de contrato o un código desconocido se tratan como INTERNAL_ERROR', () => {
    expect(toApiError({ status: 500, data: '<html>' }).code).toBe('INTERNAL_ERROR');
    expect(
      toApiError({ status: 418, data: { success: false, status: 418, error: { code: 'TEAPOT', message: 'x' } } }).code,
    ).toBe('INTERNAL_ERROR');
    expect(toApiError(undefined).code).toBe('INTERNAL_ERROR');
  });

  it.each([
    'POMODORO_NOT_FOUND',
    'POMODORO_TASK_NOT_FOUND',
    'POMODORO_ALREADY_ACTIVE',
    'POMODORO_TASK_LIMIT',
    'INVALID_POMODORO_STATE',
    'POMODORO_TASK_IN_SESSION',
    'POMODORO_TASK_NOT_IN_SESSION',
    'POMODORO_TASK_COMPLETED',
  ])('RF-50 (003): reconoce el código del pomodoro %s', (code) => {
    const error = toApiError({ status: 409, data: { success: false, status: 409, error: { code, message: 'x' } } });
    expect(error.code).toBe(code);
  });
});

describe('códigos y Retry-After de la spec 006', () => {
  const locked = (data: Record<string, unknown>) => ({
    status: 429,
    data: { success: false, status: 429, error: { code: 'TOO_MANY_ATTEMPTS', message: 'x' }, ...data },
  });

  it.each(['EMAIL_NOT_VERIFIED', 'INVALID_EMAIL_TOKEN'])('RF-05, RF-17 (006): reconoce el código %s', (code) => {
    expect(toApiError({ status: 400, data: { success: false, status: 400, error: { code, message: 'x' } } }).code).toBe(
      code,
    );
  });

  it('RF-18 (006): lee los segundos de Retry-After', () => {
    expect(toApiError(locked({ retryAfter: '702' })).retryAfterSeconds).toBe(702);
  });

  it.each([{}, { retryAfter: '0' }, { retryAfter: '-5' }, { retryAfter: '1.5' }, { retryAfter: 'abc' }, { retryAfter: '' }])(
    'RF-19 (006): sin Retry-After válido no hay segundos (%o)',
    (data) => {
      expect(toApiError(locked(data))).not.toHaveProperty('retryAfterSeconds');
    },
  );
});

describe('apiErrorMessage', () => {
  it.each([
    [702, 'Demasiados intentos fallidos. Podrás volver a intentarlo en 12 minutos.'],
    [61, 'Demasiados intentos fallidos. Podrás volver a intentarlo en 2 minutos.'],
    [60, 'Demasiados intentos fallidos. Podrás volver a intentarlo en 1 minuto.'],
    [30, 'Demasiados intentos fallidos. Podrás volver a intentarlo en 1 minuto.'],
  ])('RF-18 (006): con Retry-After %i informa de los minutos redondeados hacia arriba', (seconds, message) => {
    expect(apiErrorMessage({ code: 'TOO_MANY_ATTEMPTS', invalidFields: [], retryAfterSeconds: seconds })).toBe(message);
  });

  it('RF-19 (006): sin Retry-After usa el texto genérico', () => {
    expect(apiErrorMessage({ code: 'TOO_MANY_ATTEMPTS', invalidFields: [] })).toBe(
      'Demasiados intentos fallidos. Espera unos minutos antes de volver a intentarlo.',
    );
  });

  it('RF-41: el resto de códigos usan su mensaje propio', () => {
    expect(apiErrorMessage({ code: 'INVALID_CREDENTIALS', invalidFields: [] })).toBe(errorMessage('INVALID_CREDENTIALS'));
  });
});

describe('errorMessage', () => {
  it.each(API_ERROR_CODES)('RF-41: %s tiene un mensaje propio en español, sin el código técnico', (code) => {
    const message = errorMessage(code);
    expect(message.length).toBeGreaterThan(0);
    expect(message).not.toContain(code);
  });
});
