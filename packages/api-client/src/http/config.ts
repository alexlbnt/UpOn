export interface ApiClientConfig {
  /** Origem da API no ambiente, sem o `/v1` (ex.: `http://localhost:3000`). */
  baseUrl: string;
  /** Versão do app ou do painel, enviada em `X-App-Version`. */
  appVersion: string;
  /** Token de acesso atual, lido a cada chamada. `null` para visitante. */
  getAccessToken?: () => string | null | Promise<string | null>;
}

let current: ApiClientConfig | undefined;

/** Configura o cliente. Chame uma vez, na subida do app, antes de qualquer hook. */
export function configureApiClient(config: ApiClientConfig): void {
  current = { ...config, baseUrl: config.baseUrl.replace(/\/+$/, '') };
}

export function getApiClientConfig(): ApiClientConfig {
  if (!current) throw new Error('Chame configureApiClient() antes de usar o cliente da API.');
  return current;
}
