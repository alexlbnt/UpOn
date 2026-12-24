import { z } from 'zod';

/** Tipo de benefício da oferta. */
export const benefitTypeSchema = z.enum(['PERCENT', 'FIXED_AMOUNT', 'GIFT']);
export type BenefitType = z.infer<typeof benefitTypeSchema>;
export const BenefitType = benefitTypeSchema.enum;

/** Ciclo de vida da oferta (planejamento §1.4). */
export const offerStatusSchema = z.enum([
  'DRAFT',
  'SCHEDULED',
  'ACTIVE',
  'PAUSED',
  'SOLD_OUT',
  'EXPIRED',
  'SUSPENDED',
  'ARCHIVED',
]);
export type OfferStatus = z.infer<typeof offerStatusSchema>;
export const OfferStatus = offerStatusSchema.enum;
