import { z } from 'zod';

import { idSchema } from '../common/primitives.js';
import { merchantMemberRoleSchema } from '../merchants/enums.js';
import { platformRoleSchema } from './enums.js';

/** Vínculo ativo com uma empresa. Serve para montar a navegação; quem autoriza é a API. */
export const membershipSchema = z
  .object({ merchantId: idSchema, role: merchantMemberRoleSchema })
  .meta({ id: 'Membership' });
export type Membership = z.infer<typeof membershipSchema>;

/** Conta de quem está logado. */
export const meResponseSchema = z
  .object({
    id: idSchema,
    name: z.string(),
    email: z.string(),
    /** Sem isso, a conta entra no app mas não resgata cupons (RN07). */
    emailVerified: z.boolean(),
    phone: z.string().nullable(),
    platformRole: platformRoleSchema,
    memberships: z.array(membershipSchema),
  })
  .meta({ id: 'MeResponse' });
export type MeResponse = z.infer<typeof meResponseSchema>;
