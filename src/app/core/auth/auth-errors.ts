/**
 * Maps Firebase Auth errors to friendly, user-facing messages in Portuguese.
 *
 * Firebase throws `FirebaseError` objects carrying a stable `code` (e.g.
 * `auth/invalid-credential`). We translate the codes we expect in the email/password
 * flows and fall back to a generic message for anything unmapped.
 */
const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou senha inválidos.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/user-disabled': 'Esta conta foi desativada.',
  'auth/user-not-found': 'Não encontramos uma conta com esse e-mail.',
  'auth/wrong-password': 'E-mail ou senha inválidos.',
  'auth/email-already-in-use': 'Este e-mail já está em uso.',
  'auth/weak-password': 'A senha deve ter pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Tente novamente em alguns minutos.',
  'auth/network-request-failed': 'Falha de conexão. Verifique sua internet.',
};

const FALLBACK = 'Algo deu errado. Tente novamente.';

/** Extracts a Firebase error `code` from an unknown thrown value, if present. */
function errorCode(err: unknown): string | null {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code: unknown }).code;
    return typeof code === 'string' ? code : null;
  }
  return null;
}

/** Returns a friendly message for a thrown Firebase Auth error. */
export function messageForAuthError(err: unknown): string {
  const code = errorCode(err);
  return (code && MESSAGES[code]) || FALLBACK;
}
