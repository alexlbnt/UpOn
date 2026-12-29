import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import type { ApiEnv } from '../../../infra/config/env.js';
import { AccessTokenSigner } from '../application/ports.js';
import type { Account } from '../domain/account.js';

/** Access token ES256 (ADR-006). Não leva papéis de lojista, que são lidos do banco. */
@Injectable()
export class JwtAccessTokenSigner extends AccessTokenSigner {
  readonly expiresIn: number;

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService<ApiEnv, true>,
  ) {
    super();
    this.expiresIn = config.get('JWT_ACCESS_TTL_SECONDS', { infer: true });
  }

  sign({ id, platformRole }: Pick<Account, 'id' | 'platformRole'>, sessionId: string) {
    return this.jwt.signAsync(
      { sid: sessionId, platformRole },
      {
        algorithm: 'ES256',
        privateKey: this.config.get('JWT_PRIVATE_KEY', { infer: true }),
        keyid: this.config.get('JWT_ACTIVE_KID', { infer: true }),
        issuer: this.config.get('JWT_ISSUER', { infer: true }),
        subject: id,
        expiresIn: this.expiresIn,
      },
    );
  }
}
