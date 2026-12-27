const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Trava dos comandos que apagam ou inventam dados: só seguem com o banco da própria máquina. */
export function assertLocalDatabase(name: string, url: string | undefined): string {
  const parsed = url ? URL.parse(url) : null;
  // O `?host=` da URL do Postgres tem prioridade sobre o host dela.
  if (!url || !parsed || !LOCAL_HOSTS.has(parsed.hostname) || parsed.searchParams.has('host')) {
    throw new Error(`${name} precisa apontar para um banco local (localhost).`);
  }
  return url;
}
