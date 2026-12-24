import { z } from 'zod';

/** Situação da empresa. */
export const merchantStatusSchema = z.enum(['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']);
export type MerchantStatus = z.infer<typeof merchantStatusSchema>;
export const MerchantStatus = merchantStatusSchema.enum;

/** Papel do membro na empresa. */
export const merchantMemberRoleSchema = z.enum(['OWNER', 'MANAGER', 'STAFF']);
export type MerchantMemberRole = z.infer<typeof merchantMemberRoleSchema>;
export const MerchantMemberRole = merchantMemberRoleSchema.enum;

/** Situação do membro na empresa. */
export const merchantMemberStatusSchema = z.enum(['INVITED', 'ACTIVE', 'REMOVED']);
export type MerchantMemberStatus = z.infer<typeof merchantMemberStatusSchema>;
export const MerchantMemberStatus = merchantMemberStatusSchema.enum;
