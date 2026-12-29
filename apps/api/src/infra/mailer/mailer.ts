export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Porta de envio de e-mail. Os adaptadores nunca registram destinatário, assunto ou corpo: o corpo
 * leva links com token.
 */
export abstract class Mailer {
  abstract send(message: MailMessage): Promise<void>;
}
