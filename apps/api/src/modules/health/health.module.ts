import { Module } from '@nestjs/common';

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
    // Postgres (F0-05) e Redis entram aqui quando existirem.
    { provide: READINESS_CHECKS, useValue: [] satisfies ReadinessCheck[] },
  ],
})
export class HealthModule {}
