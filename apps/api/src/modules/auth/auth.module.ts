import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { BackgroundTasks } from '../../infra/background-tasks.service.js';
import { EmailVerification } from './application/email-verification.js';
import { LoginUser } from './application/login-user.js';
import { PasswordReset } from './application/password-reset.js';
import {
  AccessTokenSigner,
  AccountRepository,
  AttemptLimiter,
  AuthMailer,
  PasswordHasher,
} from './application/ports.js';
import { RegisterUser } from './application/register-user.js';
import { AuthController } from './http/auth.controller.js';
import { Argon2PasswordHasher } from './infra/argon2-password-hasher.js';
import { JwtAccessTokenSigner } from './infra/jwt-access-token-signer.js';
import { PrismaAccountRepository } from './infra/prisma-account.repository.js';
import { RedisAttemptLimiter } from './infra/redis-attempt-limiter.js';
import { TemplatedAuthMailer } from './infra/templated-auth-mailer.js';

@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    RegisterUser,
    LoginUser,
    EmailVerification,
    PasswordReset,
    BackgroundTasks,
    { provide: AccountRepository, useClass: PrismaAccountRepository },
    { provide: PasswordHasher, useClass: Argon2PasswordHasher },
    { provide: AttemptLimiter, useClass: RedisAttemptLimiter },
    { provide: AccessTokenSigner, useClass: JwtAccessTokenSigner },
    { provide: AuthMailer, useClass: TemplatedAuthMailer },
  ],
})
export class AuthModule {}
