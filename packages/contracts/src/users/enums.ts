import { z } from 'zod';

/** Papel na plataforma. Papéis de lojista ficam em `MerchantMemberRole`. */
export const platformRoleSchema = z.enum(['NONE', 'PLATFORM_ADMIN', 'PLATFORM_SUPPORT']);
export type PlatformRole = z.infer<typeof platformRoleSchema>;
export const PlatformRole = platformRoleSchema.enum;

/** Situação da conta. */
export const userStatusSchema = z.enum(['ACTIVE', 'SUSPENDED', 'DELETED']);
export type UserStatus = z.infer<typeof userStatusSchema>;
export const UserStatus = userStatusSchema.enum;

/** Tipo de consentimento registrado (RF13). */
export const consentTypeSchema = z.enum(['TERMS', 'PRIVACY', 'MARKETING']);
export type ConsentType = z.infer<typeof consentTypeSchema>;
export const ConsentType = consentTypeSchema.enum;
