/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */

export interface ResetPasswordRequest {
  /**
     * @minLength 1
     * @maxLength 128
     */
  token: string;
  /**
     * @minLength 8
     * @maxLength 128
     */
  password: string;
}
