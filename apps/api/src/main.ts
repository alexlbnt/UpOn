import 'reflect-metadata';

import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';

import { AppModule } from './app.module.js';
import { configureApp, createHttpAdapter } from './configure-app.js';
import type { ApiEnv } from './infra/config/env.js';

const app = await NestFactory.create<NestFastifyApplication>(AppModule, createHttpAdapter(), {
  bufferLogs: true,
});
await configureApp(app);
// No container o processo é o PID 1, que ignora o sinal reenviado pelo Nest: sai com process.exit.
app.enableShutdownHooks(undefined, { useProcessExit: true });

const config = app.get<ConfigService<ApiEnv, true>>(ConfigService);
await app.listen(config.get('PORT', { infer: true }), '0.0.0.0');
