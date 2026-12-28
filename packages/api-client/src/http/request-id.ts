/**
 * Id de correlação para os logs, não um segredo. O `crypto.randomUUID` falta em alguns motores do
 * React Native e em páginas http fora de localhost.
 */
export function createRequestId(): string {
  const { crypto } = globalThis as { crypto?: Partial<Crypto> };
  if (crypto?.randomUUID) return crypto.randomUUID();
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}
