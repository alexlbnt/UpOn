import { Injectable } from '@nestjs/common';

import type { AuthenticatedUser } from '../../../common/auth/authenticated-user.js';
import { SessionRepository } from './ports.js';

@Injectable()
export class Logout {
  constructor(private readonly sessions: SessionRepository) {}

  /** Encerra a sessão deste aparelho, com todas as rotações dela. */
  async current({ id, sessionId }: AuthenticatedUser): Promise<void> {
    await this.sessions.revokeFamily(id, sessionId, new Date());
  }

  async all({ id }: AuthenticatedUser): Promise<void> {
    await this.sessions.revokeAll(id, new Date());
  }
}
