/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */
import type { HealthResponseChecks } from './healthResponseChecks.js';
import type { HealthStatus } from './healthStatus.js';

export interface HealthResponse {
  status: HealthStatus;
  /** @minLength 1 */
  version: string;
  checks?: HealthResponseChecks;
}
