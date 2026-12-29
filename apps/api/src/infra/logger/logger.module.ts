import { ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';

import type { AppEnv, WorkerEnv } from '../config/env.js';
import { REDACT_PATHS } from './redact.js';

/** Separado do módulo para o teste de vazamento usar as mesmas opções. */
export const pinoHttpOptions = (processName: 'api' | 'worker', env: AppEnv, level: string) => ({
  level,
  base: { process: processName, env },
  redact: REDACT_PATHS,
  // Os health checks batem a cada poucos segundos; a falha do ready tem log próprio.
  autoLogging: {
    ignore: (req: { url?: string }) => req.url?.startsWith('/v1/health/') ?? false,
  },
});

/** Logs JSON. Nas requisições, `req.id` é o mesmo valor do cabeçalho `X-Request-Id`. */
export function loggerModule(processName: 'api' | 'worker') {
  return LoggerModule.forRootAsync({
    inject: [ConfigService],
    useFactory: (config: ConfigService<WorkerEnv, true>) => {
      const env: AppEnv = config.get('APP_ENV', { infer: true });
      return {
        pinoHttp: pinoHttpOptions(processName, env, config.get('LOG_LEVEL', { infer: true })),
      };
    },
  });
}
