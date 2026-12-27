import { Module } from '@nestjs/common';

import { configModule } from './infra/config/config.module.js';
import { workerEnvSchema } from './infra/config/env.js';
import { KeepAliveService } from './infra/keep-alive.service.js';
import { loggerModule } from './infra/logger/logger.module.js';

/** Módulo raiz do processo worker: consumidores BullMQ e cron, sem HTTP. */
@Module({
  imports: [configModule(workerEnvSchema), loggerModule('worker')],
  providers: [KeepAliveService],
})
export class WorkerModule {}
