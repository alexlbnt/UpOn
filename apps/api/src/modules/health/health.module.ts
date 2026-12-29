import { Module } from '@nestjs/common';

import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { RedisService } from '../../infra/redis/redis.service.js';
import {
  READINESS_CHECKS,
  type ReadinessCheck,
  ReadinessService,
} from './application/readiness.service.js';
import { HealthController } from './http/health.controller.js';

@Module({
  controllers: [HealthController],
  providers: [
    ReadinessService,
    {
      provide: READINESS_CHECKS,
      inject: [PrismaService, RedisService],
      useFactory: (prisma: PrismaService, redis: RedisService): ReadinessCheck[] => [
        { name: 'database', check: () => prisma.$queryRaw`SELECT 1` },
        { name: 'redis', check: () => redis.ping() },
      ],
    },
  ],
})
export class HealthModule {}
