import { setTimeout as delay } from 'node:timers/promises';

import { Inject, Injectable, Logger } from '@nestjs/common';
import type { HealthStatus } from '@upon/contracts';

/** Verificação de uma dependência externa (banco, Redis). Rejeita se ela estiver fora do ar. */
export interface ReadinessCheck {
  readonly name: string;
  check(): Promise<unknown>;
}

export const READINESS_CHECKS = Symbol('READINESS_CHECKS');
export const READINESS_TIMEOUT_MS = 2_000;

export interface Readiness {
  status: HealthStatus;
  checks: Record<string, HealthStatus>;
}

@Injectable()
export class ReadinessService {
  private readonly logger = new Logger(ReadinessService.name);

  constructor(@Inject(READINESS_CHECKS) private readonly checks: readonly ReadinessCheck[]) {}

  async run(): Promise<Readiness> {
    const results = await Promise.all(
      this.checks.map(async (check) => [check.name, await this.runOne(check)] as const),
    );
    return {
      status: results.every(([, status]) => status === 'ok') ? 'ok' : 'error',
      checks: Object.fromEntries(results),
    };
  }

  private async runOne(check: ReadinessCheck): Promise<HealthStatus> {
    const timeout = new AbortController();
    try {
      await Promise.race([
        check.check(),
        delay(READINESS_TIMEOUT_MS, undefined, { signal: timeout.signal }).then(() => {
          throw new Error(`Sem resposta em ${READINESS_TIMEOUT_MS} ms`);
        }),
      ]);
      return 'ok';
    } catch (error) {
      this.logger.error({ err: error, check: check.name, msg: 'Dependência indisponível' });
      return 'error';
    } finally {
      timeout.abort();
    }
  }
}
