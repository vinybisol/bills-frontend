import { messageForAuthError } from './auth-errors';

describe('messageForAuthError', () => {
  it('maps a known Firebase error code to a friendly message', () => {
    expect(messageForAuthError({ code: 'auth/email-already-in-use' })).toBe(
      'Este e-mail já está em uso.',
    );
  });

  it('treats invalid-credential and wrong-password the same way', () => {
    const expected = 'E-mail ou senha inválidos.';
    expect(messageForAuthError({ code: 'auth/invalid-credential' })).toBe(expected);
    expect(messageForAuthError({ code: 'auth/wrong-password' })).toBe(expected);
  });

  it('falls back to a generic message for an unknown code', () => {
    expect(messageForAuthError({ code: 'auth/something-new' })).toBe(
      'Algo deu errado. Tente novamente.',
    );
  });

  it('falls back when the value has no code', () => {
    expect(messageForAuthError(new Error('boom'))).toBe('Algo deu errado. Tente novamente.');
    expect(messageForAuthError(null)).toBe('Algo deu errado. Tente novamente.');
    expect(messageForAuthError('string error')).toBe('Algo deu errado. Tente novamente.');
  });
});
