import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CSRF_HEADER } from '@upon/contracts';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { isAllowedOrigin } from '../../../common/http/cors-origins.js';
import type { ApiEnv } from '../../../infra/config/env.js';

/** O prefixo `__Host-` faz o navegador exigir `Secure`, `Path=/` e nenhum `Domain`. */
const COOKIE_NAME = '__Host-upon_refresh';
const COOKIE_OPTIONS = { path: '/', httpOnly: true, secure: true, sameSite: 'strict' } as const;
const DAY_SECONDS = 24 * 60 * 60;

/** Refresh token do painel: só trafega neste cookie, que o JavaScript da página não lê. */
@Injectable()
export class WebSession {
  constructor(private readonly config: ConfigService<ApiEnv, true>) {}

  /** Barra CSRF: exige uma origem do `CORS_ORIGINS` e o cabeçalho próprio do painel. */
  assertTrusted({ headers }: FastifyRequest): void {
    const allowed = this.config.get('CORS_ORIGINS', { infer: true });
    const trusted =
      headers.origin !== undefined &&
      isAllowedOrigin(allowed, headers.origin) &&
      Boolean(headers[CSRF_HEADER.toLowerCase()]);
    if (!trusted) throw new ForbiddenException('Origem não autorizada.');
  }

  read(request: FastifyRequest): string | undefined {
    return request.cookies[COOKIE_NAME] || undefined;
  }

  write(reply: FastifyReply, refreshToken: string): void {
    const maxAge = this.config.get('REFRESH_TOKEN_TTL_DAYS', { infer: true }) * DAY_SECONDS;
    void reply.setCookie(COOKIE_NAME, refreshToken, { ...COOKIE_OPTIONS, maxAge });
  }

  clear(reply: FastifyReply): void {
    void reply.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
  }
}
