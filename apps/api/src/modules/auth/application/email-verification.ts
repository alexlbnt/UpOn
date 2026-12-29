import { Injectable } from '@nestjs/common';

import { BackgroundTasks } from '../../../infra/background-tasks.service.js';
import { AuthTokenPurpose, issueAuthToken } from '../domain/auth-token.js';
import { invalidToken } from '../domain/errors.js';
import { hashOpaqueToken } from '../domain/opaque-token.js';
import { AccountRepository, AttemptLimiter, AuthMailer } from './ports.js';

@Injectable()
export class EmailVerification {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly limiter: AttemptLimiter,
    private readonly mailer: AuthMailer,
    private readonly background: BackgroundTasks,
  ) {}

  /** Tudo depois da resposta, para nem o tempo dela revelar se a conta existe. */
  resend(email: string): void {
    const purpose = AuthTokenPurpose.EMAIL_VERIFICATION;
    this.background.run('reenvio da verificação', async () => {
      if (!(await this.limiter.allowEmail(email, purpose))) return;
      const token = issueAuthToken(purpose, new Date());
      const recipient = await this.accounts.replaceToken(email, token.record);
      if (recipient) await this.mailer.sendVerification(recipient, token.value);
    });
  }

  async verify(token: string): Promise<void> {
    if (!(await this.accounts.verifyEmail(hashOpaqueToken(token), new Date()))) {
      throw invalidToken();
    }
  }
}
