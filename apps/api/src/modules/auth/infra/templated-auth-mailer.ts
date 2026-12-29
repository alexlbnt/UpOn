import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { render } from '@react-email/render';

import type { ApiEnv } from '../../../infra/config/env.js';
import { Mailer } from '../../../infra/mailer/mailer.js';
import { AuthMailer, type MailRecipient } from '../application/ports.js';
import { AuthEmail } from './emails/auth-email.js';

@Injectable()
export class TemplatedAuthMailer extends AuthMailer {
  constructor(
    private readonly mailer: Mailer,
    private readonly config: ConfigService<ApiEnv, true>,
  ) {
    super();
  }

  sendVerification(to: MailRecipient, token: string): Promise<void> {
    return this.send(to, 'Confirme seu e-mail', {
      paragraphs: ['Falta só confirmar seu e-mail para resgatar cupons no UPON.'],
      action: { label: 'Confirmar e-mail', url: this.url('/verificar-email', token) },
      footer: 'O link vale por 24 horas. Se você não criou esta conta, ignore este e-mail.',
    });
  }

  sendPasswordReset(to: MailRecipient, token: string): Promise<void> {
    return this.send(to, 'Redefina sua senha', {
      paragraphs: ['Recebemos um pedido para trocar a senha da sua conta.'],
      action: { label: 'Criar nova senha', url: this.url('/redefinir-senha', token) },
      footer: 'O link vale por 1 hora. Se não foi você, ignore este e-mail: a senha não muda.',
    });
  }

  sendAlreadyRegistered(to: MailRecipient): Promise<void> {
    return this.send(to, 'Você já tem uma conta', {
      paragraphs: [
        'Alguém tentou criar uma conta no UPON com este e-mail, mas ela já existe.',
        'Se foi você, entre normalmente. Se esqueceu a senha, crie uma nova.',
      ],
      action: { label: 'Esqueci a senha', url: this.url('/esqueci-a-senha') },
      footer: 'Se não foi você, ignore este e-mail: nada mudou na sua conta.',
    });
  }

  /** O token vai no fragmento, que o navegador não envia ao servidor nem no `Referer`. */
  private url(path: string, token?: string): string {
    const url = new URL(path, this.config.get('WEB_BASE_URL', { infer: true }));
    if (token) url.hash = `token=${token}`;
    return url.href;
  }

  private async send(
    to: MailRecipient,
    subject: string,
    content: Omit<Parameters<typeof AuthEmail>[0], 'greetingName'>,
  ): Promise<void> {
    const email = AuthEmail({ greetingName: to.name, ...content });
    await this.mailer.send({
      to: to.email,
      subject,
      html: await render(email),
      text: await render(email, { plainText: true }),
    });
  }
}
