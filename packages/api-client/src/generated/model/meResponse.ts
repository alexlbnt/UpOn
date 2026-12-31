/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */
import type { Membership } from './membership.js';
import type { MeResponsePlatformRole } from './meResponsePlatformRole.js';

export interface MeResponse {
  /** @pattern ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$ */
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  /** @nullable */
  phone: string | null;
  platformRole: MeResponsePlatformRole;
  memberships: Membership[];
}
