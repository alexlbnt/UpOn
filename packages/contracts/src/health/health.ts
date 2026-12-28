import { z } from 'zod';

export const healthStatusSchema = z.enum(['ok', 'error']).meta({ id: 'HealthStatus' });
export type HealthStatus = z.infer<typeof healthStatusSchema>;

/** Resposta de `/health/live` e `/health/ready`. */
export const healthResponseSchema = z
  .object({
    status: healthStatusSchema,
    /** Versão da API. */
    version: z.string().min(1),
    /** Estado de cada dependência (banco, Redis). Só no `ready`. */
    checks: z.record(z.string(), healthStatusSchema).optional(),
  })
  .meta({ id: 'HealthResponse' });
export type HealthResponse = z.infer<typeof healthResponseSchema>;
