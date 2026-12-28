import { z } from 'zod';

import { errorCodeSchema } from './error-codes.js';

/** Erro de um campo, vindo da validação Zod (resposta 422). */
export const fieldErrorSchema = z
  .object({
    /** Caminho com pontos: `address.cep`, `items.0.name`. */
    path: z.string(),
    code: z.string(),
    message: z.string(),
  })
  .meta({ id: 'FieldError' });
export type FieldError = z.infer<typeof fieldErrorSchema>;

/** Corpo de toda resposta de erro (RFC 9457, `application/problem+json`). */
export const problemDetailsSchema = z
  .object({
    type: z.string(),
    title: z.string(),
    status: z.int().min(400).max(599),
    detail: z.string().optional(),
    code: errorCodeSchema,
    errors: z.array(fieldErrorSchema).optional(),
  })
  .meta({ id: 'ProblemDetails' });
export type ProblemDetails = z.infer<typeof problemDetailsSchema>;
