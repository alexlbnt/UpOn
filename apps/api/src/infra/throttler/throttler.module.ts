import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { ConfigService } from '@nestjs/config';
import { minutes, ThrottlerModule } from '@nestjs/throttler';

import type { ApiEnv } from '../config/env.js';
import { RedisService } from '../redis/redis.service.js';
import { clientIp } from './client-ip.js';

/**
 * Rate limit por IP, contado no Redis para valer entre réplicas. Só age onde houver
 * `@UseGuards(ThrottlerGuard)`; cada rota ajusta o limite com `@Throttle`.
 */
export const throttlerModule = ThrottlerModule.forRootAsync({
  inject: [ConfigService, RedisService],
  useFactory: (config: ConfigService<ApiEnv, true>, redis: RedisService) => {
    const trustProxy = config.get('TRUST_PROXY', { infer: true });
    return {
      throttlers: [{ ttl: minutes(1), limit: 10 }],
      errorMessage: 'Muitas tentativas. Tente de novo mais tarde.',
      getTracker: (request) => clientIp(request as Parameters<typeof clientIp>[0], trustProxy),
      storage: new ThrottlerStorageRedisService(redis),
    };
  },
});
