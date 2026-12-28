import * as Sentry from '@sentry/react-native';

import { env } from './env';

/** Desligado em dev e quando não há DSN. */
export function setupSentry(): void {
  Sentry.init({
    dsn: env.sentryDsn,
    enabled: !__DEV__ && Boolean(env.sentryDsn),
    environment: env.variant,
    sendDefaultPii: false,
  });
}
