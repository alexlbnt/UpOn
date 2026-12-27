// Dados fictícios para desenvolvimento: `pnpm --filter @upon/api db:seed`. Pode rodar mais de uma vez.
import './load-root-env.ts';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../src/generated/prisma/client.ts';
import { assertLocalDatabase } from './local-database.ts';

/**
 * Não é um hash válido: ninguém entra com estas contas. A S1-01 troca pelo Argon2id de uma senha de
 * dev documentada; o `update` do upsert corrige também as contas já criadas.
 */
const PLACEHOLDER_PASSWORD_HASH = 'seed-placeholder-sem-login';

const users = [
  { email: 'admin@example.com', name: 'Admin Fictício', platformRole: 'PLATFORM_ADMIN' },
  { email: 'ana@example.com', name: 'Ana Exemplo', platformRole: 'NONE' },
  { email: 'bruno@example.com', name: 'Bruno Exemplo', platformRole: 'NONE' },
  { email: 'carla@example.com', name: 'Carla Exemplo', platformRole: 'NONE' },
] as const;

const connectionString = assertLocalDatabase('DATABASE_URL', process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  for (const { email, ...profile } of users) {
    const data = { ...profile, passwordHash: PLACEHOLDER_PASSWORD_HASH };
    await prisma.user.upsert({
      where: { email },
      create: { ...data, email, emailVerifiedAt: new Date() },
      update: data,
    });
  }
  console.log(`Seed concluído: ${users.length} usuários fictícios.`);
} finally {
  await prisma.$disconnect();
}
