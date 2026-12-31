import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { LoginRequest } from '@upon/contracts';

import type { ApiEnv } from '../../../infra/config/env.js';
import { assertCanLogin } from '../domain/account.js';
import { invalidCredentials, tooManyAttempts } from '../domain/errors.js';
import { issueRefreshToken } from '../domain/session.js';
import {
  AccessTokenSigner,
  AccountRepository,
  AttemptLimiter,
  type IssuedTokens,
  PasswordHasher,
  SessionRepository,
} from './ports.js';

@Injectable()
export class LoginUser {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly sessions: SessionRepository,
    private readonly hasher: PasswordHasher,
    private readonly limiter: AttemptLimiter,
    private readonly signer: AccessTokenSigner,
    private readonly config: ConfigService<ApiEnv, true>,
  ) {}

  async execute(
    { email, password, client }: LoginRequest,
    userAgent: string | undefined,
  ): Promise<IssuedTokens> {
    const waitSeconds = await this.limiter.registerLogin(email);
    if (waitSeconds > 0) throw tooManyAttempts(waitSeconds);

    const account = await this.accounts.findByEmail(email);
    const matches = await this.hasher.verify(account?.passwordHash, password);
    if (!account || !matches) throw invalidCredentials();
    assertCanLogin(account);
    await this.limiter.clearLogin(email);

    const ttlDays = this.config.get('REFRESH_TOKEN_TTL_DAYS', { infer: true });
    const { value, ...session } = issueRefreshToken(ttlDays, new Date());
    const sessionId = await this.sessions.create({
      ...session,
      userId: account.id,
      client,
      userAgent,
    });
    return {
      accessToken: await this.signer.sign(account, sessionId),
      expiresIn: this.signer.expiresIn,
      refreshToken: value,
    };
  }
}
