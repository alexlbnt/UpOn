import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import { HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { SwaggerModule } from '@nestjs/swagger';
import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { Logger } from 'nestjs-pino';

import { toProblemDetails } from './common/errors/to-problem-details.js';
import { toCorsMatchers } from './common/http/cors-origins.js';
import { REQUEST_ID_HEADER, resolveRequestId } from './common/http/request-id.js';
import { sendProblem } from './common/http/send-problem.js';
import type { ApiEnv } from './infra/config/env.js';
import { buildOpenApiDocument } from './swagger.js';

/** Versão da API na URL (planejamento §2.8). */
export const GLOBAL_PREFIX = 'v1';

export const createHttpAdapter = () =>
  new FastifyAdapter({
    genReqId: resolveRequestId,
    // URL malformada: o Fastify responde antes dos hooks e do filtro global do Nest.
    frameworkErrors: (error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
      void reply.header(REQUEST_ID_HEADER, request.id);
      const status = error.statusCode ?? 500;
      sendProblem(reply, toProblemDetails(new HttpException(error.message, status)));
    },
  });

/** Configuração HTTP comum ao `main.ts` e aos testes e2e. */
export async function configureApp(app: NestFastifyApplication): Promise<void> {
  const config = app.get<ConfigService<ApiEnv, true>>(ConfigService);

  app.useLogger(app.get(Logger));
  app.setGlobalPrefix(GLOBAL_PREFIX);

  app
    .getHttpAdapter()
    .getInstance()
    .addHook('onRequest', (request, reply, done) => {
      void reply.header(REQUEST_ID_HEADER, request.id);
      done();
    });

  await app.register(helmet, {
    // O HTTPS é garantido na borda (HSTS); a diretiva quebraria o /docs em http local.
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
  });
  await app.register(cookie);
  app.enableCors({
    origin: toCorsMatchers(config.get('CORS_ORIGINS', { infer: true })),
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
    // O painel envia o refresh token em cookie.
    credentials: true,
    exposedHeaders: [REQUEST_ID_HEADER],
    maxAge: 600,
  });

  if (config.get('APP_ENV', { infer: true }) !== 'production') {
    SwaggerModule.setup('docs', app, () => buildOpenApiDocument(app));
  }
}
