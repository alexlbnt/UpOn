import { Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../../generated/prisma/client.js';
import type { ApiEnv } from '../config/env.js';

/** Sem limite, uma requisição ficaria presa para sempre com o banco inacessível. */
const CONNECTION_TIMEOUT_MS = 5_000;

/**
 * Client do Prisma. Só a `infra/` dos módulos deve usá-lo.
 *
 * Conecta no primeiro uso, e não na subida: com o banco fora do ar a API sobe, e o `/health/ready`
 * acusa o problema.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnApplicationShutdown {
  constructor(config: ConfigService<ApiEnv, true>) {
    const logger = new Logger(PrismaService.name);
    super({
      // O formato padrão põe os argumentos da consulta (e-mail, hash da senha) na mensagem de erro.
      errorFormat: 'minimal',
      adapter: new PrismaPg(
        {
          connectionString: config.get('DATABASE_URL', { infer: true }),
          connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
        },
        // Conexão ociosa que caiu: o pool abre outra na próxima consulta.
        { onPoolError: (err) => logger.warn({ err, msg: 'Conexão com o banco perdida' }) },
      ),
    });
  }

  /** Depois que o HTTP fechou, para não cortar requisições em andamento. */
  async onApplicationShutdown(): Promise<void> {
    await this.$disconnect();
  }
}
