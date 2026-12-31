import { z } from 'zod';

import { emailSchema } from '../common/primitives.js';
import { sessionClientSchema } from './enums.js';

/**
 * Cabeçalho que o painel envia, com qualquer valor, no login e no refresh por cookie. Um formulário
 * de outro site não consegue enviá-lo, o que barra CSRF.
 */
export const CSRF_HEADER = 'X-Upon-CSRF';

/** Limite só para o Argon2id não receber textos enormes. */
const PASSWORD_MAX_LENGTH = 128;

/** Política de senha nova (US02). Espaços contam e são mantidos. */
export const newPasswordSchema = z.string().min(8).max(PASSWORD_MAX_LENGTH);

/** Token recebido por e-mail: 256 bits em base64url. */
const emailedTokenSchema = z.string().min(1).max(128);

export const registerRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: emailSchema,
    password: newPasswordSchema,
    acceptTerms: z.literal(true),
    acceptPrivacy: z.literal(true),
    /** Opcional: aceite de comunicações de marketing. */
    acceptMarketing: z.boolean().optional(),
  })
  .meta({ id: 'RegisterRequest' });
export type RegisterRequest = z.infer<typeof registerRequestSchema>;

export const loginRequestSchema = z
  .object({
    email: emailSchema,
    /** Sem mínimo: senha curta é só uma credencial inválida. */
    password: z.string().min(1).max(PASSWORD_MAX_LENGTH),
    client: sessionClientSchema,
  })
  .meta({ id: 'LoginRequest' });
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const authTokensSchema = z
  .object({
    /** JWT de curta duração, enviado em `Authorization: Bearer`. */
    accessToken: z.string().min(1),
    /** Validade do access token, em segundos. */
    expiresIn: z.int().positive(),
    /** Valor opaco, só para `client: MOBILE`. O painel (`WEB`) o recebe em cookie httpOnly. */
    refreshToken: z.string().min(1).optional(),
  })
  .meta({ id: 'AuthTokens' });
export type AuthTokens = z.infer<typeof authTokensSchema>;

export const refreshRequestSchema = z
  .object({
    /** Enviado pelo app. O painel manda `{}`, porque o refresh vai no cookie. */
    refreshToken: z.string().min(1).max(128).optional(),
  })
  .meta({ id: 'RefreshRequest' });
export type RefreshRequest = z.infer<typeof refreshRequestSchema>;

export const verifyEmailRequestSchema = z
  .object({ token: emailedTokenSchema })
  .meta({ id: 'VerifyEmailRequest' });
export type VerifyEmailRequest = z.infer<typeof verifyEmailRequestSchema>;

export const resendVerificationRequestSchema = z
  .object({ email: emailSchema })
  .meta({ id: 'ResendVerificationRequest' });
export type ResendVerificationRequest = z.infer<typeof resendVerificationRequestSchema>;

export const forgotPasswordRequestSchema = z
  .object({ email: emailSchema })
  .meta({ id: 'ForgotPasswordRequest' });
export type ForgotPasswordRequest = z.infer<typeof forgotPasswordRequestSchema>;

export const resetPasswordRequestSchema = z
  .object({ token: emailedTokenSchema, password: newPasswordSchema })
  .meta({ id: 'ResetPasswordRequest' });
export type ResetPasswordRequest = z.infer<typeof resetPasswordRequestSchema>;
