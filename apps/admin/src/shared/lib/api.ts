import { configureApiClient } from '@upon/api-client';

import { env } from './env';

/** Chame uma vez, antes de qualquer hook. O token de acesso entra na S1. */
export function setupApi(): void {
  configureApiClient({ baseUrl: env.apiUrl, appVersion: env.appVersion });
}
