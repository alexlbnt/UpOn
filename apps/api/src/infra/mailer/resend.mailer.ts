import { Resend } from 'resend';

import { Mailer, type MailMessage } from './mailer.js';

/** Staging e produção. */
export class ResendMailer extends Mailer {
  private readonly client: Resend;

  constructor(
    apiKey: string,
    private readonly from: string,
  ) {
    super();
    this.client = new Resend(apiKey);
  }

  async send(message: MailMessage): Promise<void> {
    const { error } = await this.client.emails.send({ from: this.from, ...message });
    // A mensagem do Resend pode citar o destinatário: só o código do erro vai para o log.
    if (error) throw new Error(`Resend recusou o envio: ${error.name}`);
  }
}
