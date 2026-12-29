import { Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

import type { ApiEnv } from '../config/env.js';

const TIMEOUT_MS = 5_000;

/**
 * Conexão com o Redis. Como no banco, conecta no primeiro uso: com o Redis fora do ar a API sobe,
 * e o `/health/ready` acusa. Prefixe as chaves com o nome do módulo (`auth:...`).
 */
@Injectable()
export class RedisService extends Redis implements OnApplicationShutdown {
  constructor(config: ConfigService<ApiEnv, true>) {
    super(config.get('REDIS_URL', { infer: true }), {
      // A rede privada do Railway pode ser só IPv6; 0 aceita as duas famílias.
      family: 0,
      lazyConnect: true,
      connectTimeout: TIMEOUT_MS,
      commandTimeout: TIMEOUT_MS,
      // Falha logo, em vez de prender a requisição enquanto reconecta.
      maxRetriesPerRequest: 1,
    });
    const logger = new Logger(RedisService.name);
    this.on('error', (err: Error) => logger.warn({ err, msg: 'Falha na conexão com o Redis' }));
  }

  onApplicationShutdown(): void {
    this.disconnect();
  }
}
