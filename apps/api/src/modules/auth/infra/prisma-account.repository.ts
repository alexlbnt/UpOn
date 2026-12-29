import { randomUUIDv7 } from 'node:crypto';

import { Injectable } from '@nestjs/common';
import { UserStatus } from '@upon/contracts';

import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../infra/prisma/prisma.service.js';
import {
  AccountRepository,
  type MailRecipient,
  type NewAccount,
  type NewSession,
} from '../application/ports.js';
import type { Account } from '../domain/account.js';
import { AuthTokenPurpose, type AuthTokenRecord } from '../domain/auth-token.js';

const UNIQUE_VIOLATION = 'P2002';

@Injectable()
export class PrismaAccountRepository extends AccountRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async create({ consents, verificationToken, ...user }: NewAccount): Promise<boolean> {
    try {
      // Gravação aninhada: o Prisma faz tudo numa transação.
      await this.prisma.user.create({
        data: {
          ...user,
          consents: { create: consents },
          authTokens: { create: verificationToken },
        },
      });
      return true;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === UNIQUE_VIOLATION
      ) {
        return false;
      }
      throw error;
    }
  }

  findByEmail(email: string): Promise<Account | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true, status: true, platformRole: true },
    });
  }

  async replaceToken(email: string, token: AuthTokenRecord): Promise<MailRecipient | null> {
    const { purpose, tokenHash, expiresAt } = token;
    const user = await this.prisma.user.findUnique({
      where: {
        email,
        status: UserStatus.ACTIVE,
        ...(purpose === AuthTokenPurpose.EMAIL_VERIFICATION && { emailVerifiedAt: null }),
      },
      select: { id: true, name: true, email: true },
    });
    if (!user) return null;

    await this.prisma.authToken.upsert({
      where: { userId_purpose: { userId: user.id, purpose } },
      create: { userId: user.id, purpose, tokenHash, expiresAt },
      update: { tokenHash, expiresAt },
    });
    return { name: user.name, email: user.email };
  }

  verifyEmail(tokenHash: string, now: Date): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const userId = await consumeToken(tx, AuthTokenPurpose.EMAIL_VERIFICATION, tokenHash, now);
      if (!userId) return false;
      await markEmailVerified(tx, userId, now);
      return true;
    });
  }

  resetPassword(tokenHash: string, passwordHash: string, now: Date): Promise<string | null> {
    return this.prisma.$transaction(async (tx) => {
      const userId = await consumeToken(tx, AuthTokenPurpose.PASSWORD_RESET, tokenHash, now);
      if (!userId) return null;
      const { email } = await tx.user.update({
        where: { id: userId },
        data: { passwordHash },
        select: { email: true },
      });
      await markEmailVerified(tx, userId, now);
      await tx.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      });
      return email;
    });
  }

  async createSession(session: NewSession): Promise<string> {
    const { id } = await this.prisma.session.create({
      data: { ...session, familyId: randomUUIDv7() },
      select: { id: true },
    });
    return id;
  }
}

/** Apaga o token e devolve o dono. Dois usos simultâneos: só um apaga a linha. */
async function consumeToken(
  tx: Prisma.TransactionClient,
  purpose: AuthTokenPurpose,
  tokenHash: string,
  now: Date,
): Promise<string | null> {
  const token = await tx.authToken.findUnique({
    where: { tokenHash, purpose, expiresAt: { gt: now } },
    select: { userId: true },
  });
  if (!token) return null;
  const { count } = await tx.authToken.deleteMany({ where: { tokenHash } });
  return count === 1 ? token.userId : null;
}

/** Mantém a data da primeira verificação. */
async function markEmailVerified(tx: Prisma.TransactionClient, id: string, now: Date) {
  await tx.user.updateMany({
    where: { id, emailVerifiedAt: null },
    data: { emailVerifiedAt: now },
  });
}
