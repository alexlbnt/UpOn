/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */

export interface RegisterRequest {
  /**
     * @minLength 1
     * @maxLength 120
     */
  name: string;
  /**
     * @maxLength 254
     * @pattern ^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$
     */
  email: string;
  /**
     * @minLength 8
     * @maxLength 128
     */
  password: string;
  acceptTerms: true;
  acceptPrivacy: true;
  acceptMarketing?: boolean;
}
