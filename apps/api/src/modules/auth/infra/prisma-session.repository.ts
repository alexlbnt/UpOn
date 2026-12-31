import { randomUUIDv7 } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../infra/prisma/prisma.service.js';
import {
  type AccessSession,
  type NewSession,
  type NextSession,
  type RefreshResult,
  SessionRepository,
} from '../application/ports.js';
import type { RefreshableSession, RefreshDecision } from '../domain/session.js';

const userSelect = { select: { status: true, platformRole: true } } as const;

@Injectable()
export class PrismaSessionRepository extends SessionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async create(session: NewSession): Promise<string> {
    const { id } = await this.prisma.session.create({
      data: { ...session, familyId: randomUUIDv7() },
      select: { id: true },
    });
    return id;
  }

  async findForAccess(id: string, userId: string): Promise<AccessSession | null> {
    const session = await this.prisma.session.findUnique({
      where: { id, userId },
      select: { revokedAt: true, user: userSelect },
    });
    if (!session) return null;
    const { revokedAt, user } = session;
    return { revokedAt, userStatus: user.status, platformRole: user.platformRole };
  }

  async refresh(
    refreshTokenHash: string,
    next: NextSession,
    decide: (session: RefreshableSession) => RefreshDecision,
    now: Date,
  ): Promise<RefreshResult | null> {
    const owner = await this.prisma.session.findUnique({
      where: { refreshTokenHash },
      select: { userId: true },
    });
    if (!owner) return null;

    return this.prisma.$transaction(async (tx) => {
      await lockUser(tx, owner.userId);
      // Lida de novo: pode ter mudado enquanto esperava a trava.
      const session = await tx.session.findUnique({
        where: { refreshTokenHash },
        include: { user: userSelect },
      });
      if (!session) return null;

      const { id, userId, familyId, client, user } = session;
      const { platformRole } = user;
      const decision = decide({ ...session, userStatus: user.status });
      if (decision === 'REVOKE_FAMILY') {
        await tx.session.updateMany({
          where: { familyId, revokedAt: null },
          data: { revokedAt: now },
        });
      }
      if (decision !== 'ROTATE') return { decision, userId, familyId };

      // Só o primeiro uso conta: repetir dentro da tolerância não a estende.
      await tx.session.updateMany({ where: { id, rotatedAt: null }, data: { rotatedAt: now } });
      const created = await tx.session.create({
        data: { ...next, userId, familyId, client },
        select: { id: true },
      });
      return { decision, userId, familyId, sessionId: created.id, platformRole };
    });
  }

  async revokeFamily(userId: string, sessionId: string, now: Date): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await lockUser(tx, userId);
      const session = await tx.session.findUnique({
        where: { id: sessionId, userId },
        select: { familyId: true },
      });
      if (!session) return;
      await tx.session.updateMany({
        where: { familyId: session.familyId, revokedAt: null },
        data: { revokedAt: now },
      });
    });
  }

  async revokeAll(userId: string, now: Date): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await lockUser(tx, userId);
      await tx.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      });
    });
  }
}

/**
 * Põe em fila as mudanças nas sessões do usuário. Sem isso, a sessão criada por um refresh
 * simultâneo escaparia da revogação. A redefinição de senha pega a mesma trava ao gravar o usuário.
 */
async function lockUser(tx: Prisma.TransactionClient, userId: string): Promise<void> {
  await tx.$executeRaw`SELECT 1 FROM users WHERE id = ${userId}::uuid FOR NO KEY UPDATE`;
}
