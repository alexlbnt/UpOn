import { Injectable } from '@nestjs/common';
import type { MeResponse } from '@upon/contracts';

import { UserRepository } from './ports.js';

@Injectable()
export class GetMe {
  constructor(private readonly users: UserRepository) {}

  async execute(userId: string): Promise<MeResponse> {
    const { emailVerifiedAt, ...profile } = await this.users.getProfile(userId);
    // Os vínculos de lojista nascem com a tabela de membros, no Sprint 2.
    return { ...profile, emailVerified: emailVerifiedAt !== null, memberships: [] };
  }
}
