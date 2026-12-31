import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ZodSerializerInterceptor, ZodValidationPipe } from 'nestjs-zod';

import { ProblemDetailsFilter } from './common/filters/problem-details.filter.js';
import { configModule } from './infra/config/config.module.js';
import { apiEnvSchema } from './infra/config/env.js';
import { loggerModule } from './infra/logger/logger.module.js';
import { MailerModule } from './infra/mailer/mailer.module.js';
import { PrismaModule } from './infra/prisma/prisma.module.js';
import { RedisModule } from './infra/redis/redis.module.js';
import { throttlerModule } from './infra/throttler/throttler.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { UsersModule } from './modules/users/users.module.js';

/** Módulo raiz do processo HTTP. */
@Module({
  imports: [
    configModule(apiEnvSchema),
    loggerModule('api'),
    PrismaModule,
    RedisModule,
    MailerModule,
    throttlerModule,
    AuthModule,
    HealthModule,
    UsersModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: ProblemDetailsFilter },
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    { provide: APP_INTERCEPTOR, useClass: ZodSerializerInterceptor },
  ],
})
export class AppModule {}
