import { z } from 'zod';

/** Ciclo de vida do resgate (planejamento §1.4). */
export const claimStatusSchema = z.enum([
  'CLAIMED',
  'REDEEMED',
  'RETURNED',
  'EXPIRED',
  'CANCELLED',
  'REVERSED',
]);
export type ClaimStatus = z.infer<typeof claimStatusSchema>;
export const ClaimStatus = claimStatusSchema.enum;
