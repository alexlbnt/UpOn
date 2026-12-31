import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';

import { PlatformRoleGuard } from '../../common/guards/platform-role.guard.js';
import { BackgroundTasks } from '../../infra/background-tasks.service.js';
import { AuthenticateRequest } from './application/authenticate-request.js';
import { EmailVerification } from './application/email-verification.js';
import { LoginUser } from './application/login-user.js';
import { Logout } from './application/logout.js';
import { PasswordReset } from './application/password-reset.js';
import {
  AccessTokenSigner,
  AccessTokenVerifier,
  AccountRepository,
  AttemptLimiter,
  AuthMailer,
  PasswordHasher,
  SessionRepository,
} from './application/ports.js';
import { RefreshSession } from './application/refresh-session.js';
import { RegisterUser } from './application/register-user.js';
import { AuthController } from './http/auth.controller.js';
import { JwtAuthGuard } from './http/jwt-auth.guard.js';
import { WebSession } from './http/web-session.js';
import { Argon2PasswordHasher } from './infra/argon2-password-hasher.js';
import { JwtAccessTokenSigner } from './infra/jwt-access-token-signer.js';
import { JwtAccessTokenVerifier } from './infra/jwt-access-token-verifier.js';
import { PrismaAccountRepository } from './infra/prisma-account.repository.js';
import { PrismaSessionRepository } from './infra/prisma-session.repository.js';
import { RedisAttemptLimiter } from './infra/redis-attempt-limiter.js';
import { TemplatedAuthMailer } from './infra/templated-auth-mailer.js';

@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    RegisterUser,
    LoginUser,
    RefreshSession,
    Logout,
    AuthenticateRequest,
    WebSession,
    EmailVerification,
    PasswordReset,
    BackgroundTasks,
    { provide: AccountRepository, useClass: PrismaAccountRepository },
    { provide: SessionRepository, useClass: PrismaSessionRepository },
    { provide: PasswordHasher, useClass: Argon2PasswordHasher },
    { provide: AttemptLimiter, useClass: RedisAttemptLimiter },
    { provide: AccessTokenSigner, useClass: JwtAccessTokenSigner },
    { provide: AccessTokenVerifier, useClass: JwtAccessTokenVerifier },
    { provide: AuthMailer, useClass: TemplatedAuthMailer },
    // Globais, nesta ordem: o segundo usa a conta identificada pelo primeiro.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PlatformRoleGuard },
  ],
})
export class AuthModule {}
