import { Logger } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { READINESS_TIMEOUT_MS, ReadinessService } from './readiness.service.js';

const up = { name: 'database', check: () => Promise.resolve() };

describe('ReadinessService', () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  it('fica ok sem dependências registradas', async () => {
    expect(await new ReadinessService([]).run()).toEqual({ status: 'ok', checks: {} });
  });

  it('acusa só a dependência que falhou', async () => {
    const down = { name: 'redis', check: () => Promise.reject(new Error('fora do ar')) };
    expect(await new ReadinessService([up, down]).run()).toEqual({
      status: 'error',
      checks: { database: 'ok', redis: 'error' },
    });
  });

  it('não espera para sempre uma dependência travada', async () => {
    const stuck = { name: 'redis', check: () => new Promise(() => undefined) };
    const startedAt = performance.now();
    const result = await new ReadinessService([up, stuck]).run();
    expect(result.checks).toEqual({ database: 'ok', redis: 'error' });
    expect(performance.now() - startedAt).toBeLessThan(READINESS_TIMEOUT_MS + 1_000);
  });
});
