import { createHash } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import { RedisService } from '../../../infra/redis/redis.service.js';
import { AttemptLimiter } from '../application/ports.js';
import type { AuthTokenPurpose } from '../domain/auth-token.js';
import { ATTEMPTS_WINDOW_SECONDS, lockoutSeconds } from '../domain/lockout-policy.js';

const EMAILS_PER_WINDOW = 3;
const EMAIL_WINDOW_SECONDS = 60 * 60;

/** O e-mail entra nas chaves só como hash, para não espalhar dado pessoal. */
const digest = (email: string) => createHash('sha256').update(email).digest('hex');
const attemptsKey = (email: string) => `auth:login:attempts:${digest(email)}`;
const lockKey = (email: string) => `auth:login:lock:${digest(email)}`;

@Injectable()
export class RedisAttemptLimiter extends AttemptLimiter {
  constructor(private readonly redis: RedisService) {
    super();
  }

  async registerLogin(email: string): Promise<number> {
    const locked = await this.redis.ttl(lockKey(email));
    if (locked > 0) return locked;

    const attempt = await this.increment(attemptsKey(email), ATTEMPTS_WINDOW_SECONDS);
    const seconds = lockoutSeconds(attempt);
    if (seconds === 0) return 0;
    // O bloqueio começa junto com a tentativa. Entre várias simultâneas, só quem o cria segue.
    const acquired = await this.redis.set(lockKey(email), '1', 'EX', seconds, 'NX');
    return acquired ? 0 : seconds;
  }

  async clearLogin(email: string): Promise<void> {
    await this.redis.del(attemptsKey(email), lockKey(email));
  }

  async allowEmail(email: string, purpose: AuthTokenPurpose): Promise<boolean> {
    const sent = await this.increment(
      `auth:mail:${purpose}:${digest(email)}`,
      EMAIL_WINDOW_SECONDS,
      'NX',
    );
    return sent <= EMAILS_PER_WINDOW;
  }

  /** `NX` mantém a janela fixa desde o primeiro evento; sem ele, cada evento a renova. */
  private async increment(key: string, ttlSeconds: number, mode?: 'NX'): Promise<number> {
    const pipeline = this.redis.multi().incr(key);
    if (mode) pipeline.expire(key, ttlSeconds, mode);
    else pipeline.expire(key, ttlSeconds);
    const results = await pipeline.exec();
    const [error, count] = results?.[0] ?? [new Error('Transação do Redis cancelada'), 0];
    if (error) throw error;
    return Number(count);
  }
}
