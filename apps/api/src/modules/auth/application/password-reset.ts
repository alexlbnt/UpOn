import { Injectable } from '@nestjs/common';

import { BackgroundTasks } from '../../../infra/background-tasks.service.js';
import { AuthTokenPurpose, issueAuthToken } from '../domain/auth-token.js';
import { invalidToken } from '../domain/errors.js';
import { hashOpaqueToken } from '../domain/opaque-token.js';
import { AccountRepository, AttemptLimiter, AuthMailer, PasswordHasher } from './ports.js';

@Injectable()
export class PasswordReset {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly hasher: PasswordHasher,
    private readonly limiter: AttemptLimiter,
    private readonly mailer: AuthMailer,
    private readonly background: BackgroundTasks,
  ) {}

  /** Tudo depois da resposta, para nem o tempo dela revelar se a conta existe. */
  request(email: string): void {
    const purpose = AuthTokenPurpose.PASSWORD_RESET;
    this.background.run('recuperação de senha', async () => {
      if (!(await this.limiter.allowEmail(email, purpose))) return;
      const token = issueAuthToken(purpose, new Date());
      const recipient = await this.accounts.replaceToken(email, token.record);
      if (recipient) await this.mailer.sendPasswordReset(recipient, token.value);
    });
  }

  async reset(token: string, password: string): Promise<void> {
    const passwordHash = await this.hasher.hash(password);
    const email = await this.accounts.resetPassword(
      hashOpaqueToken(token),
      passwordHash,
      new Date(),
    );
    if (email === null) throw invalidToken();
    await this.limiter.clearLogin(email);
  }
}
