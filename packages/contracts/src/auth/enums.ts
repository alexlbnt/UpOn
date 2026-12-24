import { z } from 'zod';

/** Cliente que abriu a sessão. */
export const sessionClientSchema = z.enum(['MOBILE', 'WEB']);
export type SessionClient = z.infer<typeof sessionClientSchema>;
export const SessionClient = sessionClientSchema.enum;
