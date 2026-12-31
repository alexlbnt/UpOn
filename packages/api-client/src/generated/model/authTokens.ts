/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */

export interface AuthTokens {
  /** @minLength 1 */
  accessToken: string;
  /**
     * @maximum 9007199254740991
     * @exclusiveMinimum 0
     */
  expiresIn: number;
  /** @minLength 1 */
  refreshToken?: string;
}
