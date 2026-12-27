import { pino } from 'pino';
import { describe, expect, it } from 'vitest';

import { REDACT_PATHS } from './redact.js';

describe('REDACT_PATHS', () => {
  it('esconde credenciais em qualquer um dos níveis cobertos', () => {
    const lines: string[] = [];
    const logger = pino({ redact: REDACT_PATHS }, { write: (line: string) => lines.push(line) });

    logger.info({
      password: 's3cr3t',
      body: { password: 's3cr3t', refreshToken: 's3cr3t', email: 'ana@example.com' },
      req: { headers: { authorization: 'Bearer s3cr3t', cookie: 'sid=s3cr3t' } },
      res: { headers: { 'set-cookie': ['sid=s3cr3t'] } },
    });

    expect(lines).toHaveLength(1);
    expect(lines[0]).not.toContain('s3cr3t');
    expect(lines[0]).toContain('ana@example.com');
  });
});
