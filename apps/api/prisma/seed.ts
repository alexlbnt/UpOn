// Dados fictícios para desenvolvimento: `pnpm --filter @upon/api db:seed`. Pode rodar mais de uma vez.
import './load-root-env.ts';

import { PrismaPg } from '@prisma/adapter-pg';
import argon2 from 'argon2';

import { PrismaClient } from '../src/generated/prisma/client.ts';
import { assertLocalDatabase } from './local-database.ts';

/** Senha pública das contas fictícias. O seed só roda com o banco em localhost. */
const DEV_PASSWORD = 'upon-dev-123';

const users = [
  { email: 'admin@example.com', name: 'Admin Fictício', platformRole: 'PLATFORM_ADMIN' },
  { email: 'ana@example.com', name: 'Ana Exemplo', platformRole: 'NONE' },
  { email: 'bruno@example.com', name: 'Bruno Exemplo', platformRole: 'NONE' },
  { email: 'carla@example.com', name: 'Carla Exemplo', platformRole: 'NONE' },
] as const;

const connectionString = assertLocalDatabase('DATABASE_URL', process.env.DATABASE_URL);
const passwordHash = await argon2.hash(DEV_PASSWORD);
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  for (const { email, ...profile } of users) {
    const data = { ...profile, passwordHash };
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
