import { Module } from '@nestjs/common';

import { GetMe } from './application/get-me.js';
import { UserRepository } from './application/ports.js';
import { MeController } from './http/me.controller.js';
import { PrismaUserRepository } from './infra/prisma-user.repository.js';

@Module({
  controllers: [MeController],
  providers: [GetMe, { provide: UserRepository, useClass: PrismaUserRepository }],
})
export class UsersModule {}
