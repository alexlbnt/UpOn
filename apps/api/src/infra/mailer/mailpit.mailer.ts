import { Mailer, type MailMessage } from './mailer.js';

const TIMEOUT_MS = 5_000;

/** Dev: entrega na caixa local do Mailpit, que mostra os e-mails no navegador. */
export class MailpitMailer extends Mailer {
  constructor(
    private readonly baseUrl: string,
    private readonly from: string,
  ) {
    super();
  }

  async send({ to, subject, html, text }: MailMessage): Promise<void> {
    const response = await fetch(new URL('/api/v1/send', this.baseUrl), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        From: parseAddress(this.from),
        To: [{ Email: to }],
        Subject: subject,
        HTML: html,
        Text: text,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Mailpit recusou o envio: HTTP ${response.status}`);
  }
}

/** `Nome <email>` ou só o e-mail. */
function parseAddress(address: string): { Name?: string; Email: string } {
  const match = /^(.*?)\s*<(.+)>$/.exec(address);
  return match?.[2] ? { Name: match[1], Email: match[2] } : { Email: address };
}
