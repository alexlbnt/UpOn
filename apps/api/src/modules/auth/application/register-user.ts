import { Injectable } from '@nestjs/common';
import type { RegisterRequest } from '@upon/contracts';

import { BackgroundTasks } from '../../../infra/background-tasks.service.js';
import { AuthTokenPurpose, issueAuthToken } from '../domain/auth-token.js';
import { consentsAtSignup } from '../domain/consents.js';
import { AccountRepository, AttemptLimiter, AuthMailer, PasswordHasher } from './ports.js';

@Injectable()
export class RegisterUser {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly hasher: PasswordHasher,
    private readonly limiter: AttemptLimiter,
    private readonly mailer: AuthMailer,
    private readonly background: BackgroundTasks,
  ) {}

  /** Não informa se o e-mail já tinha conta: quem fica sabendo é o dono, por e-mail. */
  async execute({ name, email, password, acceptMarketing }: RegisterRequest): Promise<void> {
    const now = new Date();
    const token = issueAuthToken(AuthTokenPurpose.EMAIL_VERIFICATION, now);
    const created = await this.accounts.create({
      name,
      email,
      passwordHash: await this.hasher.hash(password),
      consents: consentsAtSignup({ marketing: acceptMarketing === true }, now),
      verificationToken: token.record,
    });

    this.background.run('e-mail de cadastro', async () => {
      if (!(await this.limiter.allowEmail(email, AuthTokenPurpose.EMAIL_VERIFICATION))) return;
      // Conta existente: não repete o nome digitado, que pode ser de outra pessoa.
      if (created) await this.mailer.sendVerification({ name, email }, token.value);
      else await this.mailer.sendAlreadyRegistered({ name: '', email });
    });
  }
}
