import { z } from 'zod';

/** Query de listagem: `?limit=20&cursor=...`. O cursor é opaco para o cliente. */
export const cursorQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().min(1).optional(),
});
export type CursorQuery = z.infer<typeof cursorQuerySchema>;

/** Página de resultados. `nextCursor` é `null` na última página. */
export const cursorPageSchema = <T extends z.ZodType>(item: T) =>
  z.object({
    data: z.array(item),
    nextCursor: z.string().nullable(),
  });
export type CursorPage<T> = { data: T[]; nextCursor: string | null };
