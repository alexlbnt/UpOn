import { z } from 'zod';

import { isValidWildcardOrigin, isWildcardOrigin } from '../../common/http/cors-origins.js';

const nodeEnvSchema = z.enum(['development', 'test', 'production']);
const appEnvSchema = z.enum(['development', 'test', 'staging', 'production']);

const originSchema = z
  .string()
  .refine(
    (value) =>
      isWildcardOrigin(value) ? isValidWildcardOrigin(value) : URL.parse(value)?.origin === value,
    {
      error:
        'use só a origem, sem caminho nem barra no fim (ex.: https://painel.exemplo.com ou, fora de produção, https://*.projeto.pages.dev)',
    },
  );

const corsOriginsSchema = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin !== ''),
  )
  .pipe(z.array(originSchema).min(1, { error: 'informe ao menos uma origem' }));

/** Aceita só URL do Postgres. A mensagem nunca repete o valor, que tem a senha. */
const postgresUrlSchema = z
  .string()
  .refine((value) => /^postgres(ql)?:$/.test(URL.parse(value)?.protocol ?? ''), {
    error: 'use uma URL postgresql://',
  });

const workerShape = {
  NODE_ENV: nodeEnvSchema,
  /** Ambiente de publicação. Staging também roda com `NODE_ENV=production`. */
  APP_ENV: z.preprocess((value) => (value === '' ? undefined : value), appEnvSchema.optional()),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent']).default('info'),
};

/** Sem `APP_ENV`, vale o `NODE_ENV`: esquecer a variável nunca deixa a produção mais aberta. */
const withAppEnv = <T extends { NODE_ENV: z.infer<typeof nodeEnvSchema>; APP_ENV?: AppEnv }>(
  env: T,
) => ({ ...env, APP_ENV: env.APP_ENV ?? env.NODE_ENV });

export type AppEnv = z.infer<typeof appEnvSchema>;

/** Variáveis do processo worker. */
export const workerEnvSchema = z.object(workerShape).transform(withAppEnv);
export type WorkerEnv = z.infer<typeof workerEnvSchema>;

/** Variáveis do processo HTTP. */
export const apiEnvSchema = z
  .object({
    ...workerShape,
    PORT: z.string().regex(/^\d+$/).transform(Number).pipe(z.int().min(1).max(65535)),
    CORS_ORIGINS: corsOriginsSchema,
    /** Conexão da API: em staging e produção, o pooler. As migrations usam a `DIRECT_URL`. */
    DATABASE_URL: postgresUrlSchema,
  })
  .transform(withAppEnv)
  // Os previews do painel mudam de endereço a cada PR. Produção tem endereço fixo.
  .refine((env) => env.APP_ENV !== 'production' || !env.CORS_ORIGINS.some(isWildcardOrigin), {
    path: ['CORS_ORIGINS'],
    error: 'curinga não é aceito em produção',
  });
export type ApiEnv = z.infer<typeof apiEnvSchema>;

/** Valida o ambiente. O erro cita só os nomes das variáveis, nunca os valores. */
export function parseEnv<T>(schema: z.ZodType<T>, raw: Record<string, unknown>): T {
  const result = schema.safeParse(raw);
  if (result.success) return result.data;

  const problems = result.error.issues.map((issue) => {
    const name = String(issue.path[0] ?? '(ambiente)');
    return raw[name] === undefined
      ? `  - ${name}: variável obrigatória ausente`
      : `  - ${name}: ${issue.message}`;
  });
  throw new Error(`Variáveis de ambiente inválidas:\n${problems.join('\n')}`);
}
