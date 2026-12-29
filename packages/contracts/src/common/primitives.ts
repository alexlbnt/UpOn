import { z } from 'zod';

/** Id de qualquer entidade: UUID v7 (ADR-012). */
export const idSchema = z.uuidv7();

/** E-mail já normalizado: sem espaços nas pontas e em minúsculas, como no banco. */
export const emailSchema = z.string().trim().toLowerCase().check(z.email()).max(254);

/** Instante em UTC, ISO 8601 com `Z`. Offsets como `-03:00` são recusados. */
export const isoDateTimeSchema = z.iso.datetime();

/** Maior valor da coluna `int` do Postgres (cerca de R$ 21,4 milhões). */
const MAX_CENTS = 2_147_483_647;

/** Dinheiro em centavos inteiros. Use em campos com sufixo `Cents`. */
export const centsSchema = z.int().min(0).max(MAX_CENTS);
