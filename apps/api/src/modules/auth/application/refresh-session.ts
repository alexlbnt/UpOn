import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { SessionClient } from '@upon/contracts';

import type { ApiEnv } from '../../../infra/config/env.js';
import { accountSuspended, sessionRevoked } from '../domain/errors.js';
import { hashOpaqueToken } from '../domain/opaque-token.js';
import { decideRefresh, issueRefreshToken } from '../domain/session.js';
import { AccessTokenSigner, type IssuedTokens, SessionRepository } from './ports.js';

@Injectable()
export class RefreshSession {
  private readonly logger = new Logger(RefreshSession.name);

  constructor(
    private readonly sessions: SessionRepository,
    private readonly signer: AccessTokenSigner,
    private readonly config: ConfigService<ApiEnv, true>,
  ) {}

  /** `client` é o canal por onde o token chegou: corpo (`MOBILE`) ou cookie (`WEB`). */
  async execute(
    refreshToken: string,
    client: SessionClient,
    userAgent: string | undefined,
  ): Promise<IssuedTokens> {
    const now = new Date();
    const ttlDays = this.config.get('REFRESH_TOKEN_TTL_DAYS', { infer: true });
    const { value, ...next } = issueRefreshToken(ttlDays, now);
    const result = await this.sessions.refresh(
      hashOpaqueToken(refreshToken),
      { ...next, userAgent },
      (session) => decideRefresh(session, client, now),
      now,
    );

    if (result?.decision === 'REVOKE_FAMILY') {
      const { userId, familyId } = result;
      this.logger.warn({ msg: 'Reuso de refresh token: família revogada', userId, familyId });
    }
    if (result?.decision === 'SUSPENDED') throw accountSuspended();
    if (result?.decision !== 'ROTATE') throw sessionRevoked();

    return {
      accessToken: await this.signer.sign(
        { id: result.userId, platformRole: result.platformRole },
        result.sessionId,
      ),
      expiresIn: this.signer.expiresIn,
      refreshToken: value,
    };
  }
}
