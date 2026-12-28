import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { OpenAPIObject } from '@nestjs/swagger';

import { AppModule } from './app.module.js';
import { createHttpAdapter, GLOBAL_PREFIX } from './configure-app.js';
import { buildOpenApiDocument } from './swagger.js';

/**
 * Gera o documento sem abrir porta nem conectar em nada: no modo `preview`, o Nest só lê os
 * módulos e não instancia providers. Usado por `scripts/generate-openapi.mjs`.
 */
export async function createOpenApiDocument(): Promise<OpenAPIObject> {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, createHttpAdapter(), {
    preview: true,
    logger: false,
    abortOnError: false,
  });
  app.setGlobalPrefix(GLOBAL_PREFIX);
  return buildOpenApiDocument(app);
}
