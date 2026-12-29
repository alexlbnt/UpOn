import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AuthTokens, LoginRequest } from '@upon/contracts';

import type { ApiEnv } from '../../../infra/config/env.js';
import { assertCanLogin } from '../domain/account.js';
import { invalidCredentials, tooManyAttempts } from '../domain/errors.js';
import { createOpaqueToken } from '../domain/opaque-token.js';
import { AccessTokenSigner, AccountRepository, AttemptLimiter, PasswordHasher } from './ports.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const USER_AGENT_MAX_LENGTH = 255;

@Injectable()
export class LoginUser {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly hasher: PasswordHasher,
    private readonly limiter: AttemptLimiter,
    private readonly signer: AccessTokenSigner,
    private readonly config: ConfigService<ApiEnv, true>,
  ) {}

  async execute(
    { email, password, client }: LoginRequest,
    userAgent: string | undefined,
  ): Promise<AuthTokens> {
    const waitSeconds = await this.limiter.registerLogin(email);
    if (waitSeconds > 0) throw tooManyAttempts(waitSeconds);

    const account = await this.accounts.findByEmail(email);
    const matches = await this.hasher.verify(account?.passwordHash, password);
    if (!account || !matches) throw invalidCredentials();
    assertCanLogin(account);
    await this.limiter.clearLogin(email);

    const refreshToken = createOpaqueToken();
    const ttlDays = this.config.get('REFRESH_TOKEN_TTL_DAYS', { infer: true });
    const sessionId = await this.accounts.createSession({
      userId: account.id,
      refreshTokenHash: refreshToken.hash,
      client,
      expiresAt: new Date(Date.now() + ttlDays * DAY_MS),
      userAgent: userAgent?.slice(0, USER_AGENT_MAX_LENGTH),
    });
    return {
      accessToken: await this.signer.sign(account, sessionId),
      expiresIn: this.signer.expiresIn,
      refreshToken: refreshToken.value,
    };
  }
}
