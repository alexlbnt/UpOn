import { Module } from '@nestjs/common';

import { PrismaService } from '../../infra/prisma/prisma.service.js';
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
    // O Redis entra aqui quando existir.
    {
      provide: READINESS_CHECKS,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService): ReadinessCheck[] => [
        { name: 'database', check: () => prisma.$queryRaw`SELECT 1` },
      ],
    },
  ],
})
export class HealthModule {}
