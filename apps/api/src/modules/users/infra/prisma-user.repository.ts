import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../infra/prisma/prisma.service.js';
import { type UserProfile, UserRepository } from '../application/ports.js';

@Injectable()
export class PrismaUserRepository extends UserRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  getProfile(id: string): Promise<UserProfile> {
    return this.prisma.user.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerifiedAt: true,
        phone: true,
        platformRole: true,
      },
    });
  }
}
