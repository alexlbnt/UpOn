import type { AuthTokens, PlatformRole, SessionClient } from '@upon/contracts';

import type { Account } from '../domain/account.js';
import type { AuthTokenPurpose, AuthTokenRecord } from '../domain/auth-token.js';
import type { ConsentRecord } from '../domain/consents.js';
import type { RefreshableSession, RefreshDecision } from '../domain/session.js';

// Classes abstratas, e não interfaces, para servirem de token de injeção do Nest.

export interface NewAccount {
  name: string;
  email: string;
  passwordHash: string;
  consents: ConsentRecord[];
  verificationToken: AuthTokenRecord;
}

export interface NewSession {
  userId: string;
  refreshTokenHash: string;
  client: SessionClient;
  expiresAt: Date;
  userAgent: string | undefined;
}

/** Sessão criada por um refresh: dono, família e cliente vêm da anterior. */
export type NextSession = Omit<NewSession, 'userId' | 'client'>;

/** O que a API confere a cada requisição autenticada. */
export type AccessSession = Pick<RefreshableSession, 'revokedAt' | 'userStatus'> & {
  platformRole: PlatformRole;
};

export type RefreshResult = { userId: string; familyId: string } & (
  | { decision: 'ROTATE'; sessionId: string; platformRole: PlatformRole }
  | { decision: Exclude<RefreshDecision, 'ROTATE'> }
);

/** Par emitido no login e no refresh. A camada HTTP decide como entregar o refresh. */
export type IssuedTokens = Required<AuthTokens>;

export interface MailRecipient {
  name: string;
  email: string;
}

export abstract class AccountRepository {
  /** Grava usuário, consentimentos e token juntos. Devolve `false` se o e-mail já existe. */
  abstract create(account: NewAccount): Promise<boolean>;
  abstract findByEmail(email: string): Promise<Account | null>;
  /**
   * Troca o token da mesma finalidade, se houver. Só para conta ativa e, na verificação, só se o
   * e-mail ainda não foi verificado; senão devolve `null`.
   */
  abstract replaceToken(email: string, token: AuthTokenRecord): Promise<MailRecipient | null>;
  /** Consome o token e marca o e-mail como verificado. `false` se o token não vale. */
  abstract verifyEmail(tokenHash: string, now: Date): Promise<boolean>;
  /**
   * Consome o token, troca a senha e encerra todas as sessões. Receber o link também prova a posse
   * do e-mail, que passa a verificado. Devolve o e-mail da conta, ou `null` se o token não vale.
   */
  abstract resetPassword(
    tokenHash: string,
    passwordHash: string,
    now: Date,
  ): Promise<string | null>;
}

export abstract class SessionRepository {
  /** Abre uma família nova de sessões e devolve o id da sessão. */
  abstract create(session: NewSession): Promise<string>;
  /** `null` se a sessão não existe ou é de outro usuário. */
  abstract findForAccess(id: string, userId: string): Promise<AccessSession | null>;
  /**
   * Acha a sessão pelo hash, consulta `decide` e aplica a decisão, sem que outra mudança nas sessões
   * do usuário aconteça no meio. `null` se o token é desconhecido.
   */
  abstract refresh(
    refreshTokenHash: string,
    next: NextSession,
    decide: (session: RefreshableSession) => RefreshDecision,
    now: Date,
  ): Promise<RefreshResult | null>;
  /** Revoga a família da sessão. */
  abstract revokeFamily(userId: string, sessionId: string, now: Date): Promise<void>;
  abstract revokeAll(userId: string, now: Date): Promise<void>;
}

export abstract class PasswordHasher {
  abstract hash(password: string): Promise<string>;
  /** Sem hash (conta inexistente), gasta o mesmo tempo e devolve `false`. */
  abstract verify(hash: string | undefined, password: string): Promise<boolean>;
}

export abstract class AttemptLimiter {
  /**
   * Conta a tentativa antes de conferir a senha, para tentativas paralelas não furarem o bloqueio.
   * Devolve quantos segundos esperar, ou 0 se pode seguir.
   */
  abstract registerLogin(email: string): Promise<number>;
  abstract clearLogin(email: string): Promise<void>;
  /** Teto de e-mails por destinatário. `false` se passou do limite. */
  abstract allowEmail(email: string, purpose: AuthTokenPurpose): Promise<boolean>;
}

export abstract class AccessTokenSigner {
  abstract readonly expiresIn: number;
  abstract sign(account: Pick<Account, 'id' | 'platformRole'>, sessionId: string): Promise<string>;
}

export interface AccessTokenClaims {
  userId: string;
  sessionId: string;
}

export abstract class AccessTokenVerifier {
  /** Lança `TOKEN_EXPIRED` ou, para qualquer outro problema, `UNAUTHENTICATED`. */
  abstract verify(token: string): Promise<AccessTokenClaims>;
}

export abstract class AuthMailer {
  abstract sendVerification(to: MailRecipient, token: string): Promise<void>;
  abstract sendPasswordReset(to: MailRecipient, token: string): Promise<void>;
  /** Alguém tentou se cadastrar com um e-mail que já tem conta. */
  abstract sendAlreadyRegistered(to: MailRecipient): Promise<void>;
}
