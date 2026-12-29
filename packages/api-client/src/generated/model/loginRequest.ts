/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */
import type { LoginRequestClient } from './loginRequestClient.js';

export interface LoginRequest {
  /**
     * @maxLength 254
     * @pattern ^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$
     */
  email: string;
  /**
     * @minLength 1
     * @maxLength 128
     */
  password: string;
  client: LoginRequestClient;
}
