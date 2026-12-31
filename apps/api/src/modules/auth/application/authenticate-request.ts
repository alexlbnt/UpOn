import { Injectable } from '@nestjs/common';

import type { AuthenticatedUser } from '../../../common/auth/authenticated-user.js';
import { assertSessionUsable } from '../domain/session.js';
import { AccessTokenVerifier, SessionRepository } from './ports.js';

/** Confere o token e, no banco, a sessão e a conta. O papel vem do banco, não do token. */
@Injectable()
export class AuthenticateRequest {
  constructor(
    private readonly verifier: AccessTokenVerifier,
    private readonly sessions: SessionRepository,
  ) {}

  async execute(accessToken: string): Promise<AuthenticatedUser> {
    const { userId, sessionId } = await this.verifier.verify(accessToken);
    const session = await this.sessions.findForAccess(sessionId, userId);
    assertSessionUsable(session);
    return { id: userId, sessionId, platformRole: session.platformRole };
  }
}
