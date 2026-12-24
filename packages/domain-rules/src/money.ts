/**
 * Formata centavos inteiros em reais: `1234` → `R$ 12,34`.
 * Não usa `Intl`, para dar o mesmo resultado em Node, navegador e Hermes.
 */
export function formatCents(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    throw new RangeError(`Valor em centavos deve ser inteiro: ${cents}`);
  }
  const digits = String(Math.abs(cents)).padStart(3, '0');
  const reais = digits.slice(0, -2).replace(/\B(?=(\d{3})+$)/g, '.');
  return `${cents < 0 ? '-' : ''}R$ ${reais},${digits.slice(-2)}`;
}
