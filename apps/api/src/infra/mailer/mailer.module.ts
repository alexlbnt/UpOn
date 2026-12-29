import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { ApiEnv } from '../config/env.js';
import { Mailer } from './mailer.js';
import { MailpitMailer } from './mailpit.mailer.js';
import { ResendMailer } from './resend.mailer.js';

/** Com `RESEND_API_KEY`, envia pelo Resend; sem ela (só em dev e teste), pelo Mailpit. */
@Global()
@Module({
  providers: [
    {
      provide: Mailer,
      inject: [ConfigService],
      useFactory: (config: ConfigService<ApiEnv, true>): Mailer => {
        const apiKey = config.get('RESEND_API_KEY', { infer: true });
        const from = config.get('MAIL_FROM', { infer: true });
        return apiKey
          ? new ResendMailer(apiKey, from)
          : new MailpitMailer(config.get('MAILPIT_URL', { infer: true }), from);
      },
    },
  ],
  exports: [Mailer],
})
export class MailerModule {}
