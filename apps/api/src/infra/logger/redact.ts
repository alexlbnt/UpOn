const SENSITIVE_KEYS = [
  'authorization',
  'cookie',
  'password',
  'passwordHash',
  'token',
  'tokenHash',
  'accessToken',
  'refreshToken',
  'refreshTokenHash',
];

/** O pino não tem curinga de profundidade: cobre da raiz até dois níveis, mais os cabeçalhos. */
export const REDACT_PATHS = [
  ...SENSITIVE_KEYS.flatMap((key) => [key, `*.${key}`, `*.*.${key}`]),
  'res.headers["set-cookie"]',
];
