import Constants from 'expo-constants';

const DEV_API_PORT = 3000;

interface ApiUrlSource {
  /** `EXPO_PUBLIC_API_URL`. */
  configured: string | undefined;
  /** Endereço do Metro (`192.168.0.10:8081`). Só existe em dev. */
  hostUri: string | undefined;
}

/**
 * Origem da API. Em dev, sem URL definida, usa o computador que roda o Metro: no celular físico,
 * `localhost` seria o próprio celular.
 */
export function resolveApiUrl({ configured, hostUri }: ApiUrlSource): string {
  if (configured) return configured;
  const host = hostUri?.split(':')[0];
  if (!host) throw new Error('Defina EXPO_PUBLIC_API_URL.');
  return `http://${host}:${DEV_API_PORT}`;
}

// O Metro troca `process.env.EXPO_PUBLIC_*` pelo valor no build: o acesso precisa ser literal.
export const env = {
  apiUrl: resolveApiUrl({
    configured: process.env.EXPO_PUBLIC_API_URL,
    hostUri: Constants.expoConfig?.hostUri,
  }),
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  appVersion: Constants.expoConfig?.version ?? 'desconhecida',
  variant: String(Constants.expoConfig?.extra?.variant ?? 'development'),
};
