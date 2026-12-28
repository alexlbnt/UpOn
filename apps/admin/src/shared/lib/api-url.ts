const DEV_API_URL = 'http://localhost:3000';

/** Origem da API (`VITE_API_URL`). Sem valor, usa a API local, a menos que ele seja obrigatório. */
export function resolveApiUrl(configured: string | undefined, { required = false } = {}): string {
  if (!configured) {
    if (required) throw new Error('Defina VITE_API_URL.');
    return DEV_API_URL;
  }
  // Sem o protocolo, o navegador trataria o endereço como um caminho do próprio painel.
  if (!/^https?:\/\/./.test(configured)) {
    throw new Error(`VITE_API_URL inválida: "${configured}". Comece com http:// ou https://.`);
  }
  return configured;
}
