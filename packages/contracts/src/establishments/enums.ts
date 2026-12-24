import { z } from 'zod';

/** Situação da unidade. */
export const establishmentStatusSchema = z.enum(['ACTIVE', 'INACTIVE']);
export type EstablishmentStatus = z.infer<typeof establishmentStatusSchema>;
export const EstablishmentStatus = establishmentStatusSchema.enum;
