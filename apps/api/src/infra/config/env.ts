import { createPrivateKey, createPublicKey } from 'node:crypto';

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

const redisUrlSchema = z
  .string()
  .refine((value) => /^rediss?:$/.test(URL.parse(value)?.protocol ?? ''), {
    error: 'use uma URL redis:// ou rediss://',
  });

const httpUrlSchema = z.url({ protocol: /^https?$/, error: 'use uma URL http(s)://' });

const fromBase64 = (value: string) => Buffer.from(value, 'base64').toString('utf8');

/** Chave privada EC P-256 em PEM, guardada em base64 para caber em uma linha. */
const jwtPrivateKeySchema = z
  .string()
  .transform(fromBase64)
  .refine(isP256PrivateKey, { error: 'use uma chave privada EC P-256 (PEM) em base64' });

function isP256PrivateKey(pem: string): boolean {
  try {
    return createPrivateKey(pem).asymmetricKeyDetails?.namedCurve === 'prime256v1';
  } catch {
    return false;
  }
}

/** Sem a checagem do cabeçalho, uma chave privada colada por engano seria aceita. */
function isP256PublicKey(pem: string): boolean {
  try {
    return (
      pem.startsWith('-----BEGIN PUBLIC KEY-----') &&
      createPublicKey(pem).asymmetricKeyDetails?.namedCurve === 'prime256v1'
    );
  } catch {
    return false;
  }
}

/** JSON `{ "<kid>": "<chave pública em base64>" }`. A mensagem nunca repete o valor. */
const jwtPublicKeysSchema = z
  .string()
  .transform((value, ctx): unknown => {
    try {
      return JSON.parse(value);
    } catch {
      ctx.addIssue({ code: 'custom', message: 'use um JSON { "<kid>": "<chave em base64>" }' });
      return z.NEVER;
    }
  })
  .pipe(
    z.record(
      z.string().min(1),
      z
        .string()
        .transform(fromBase64)
        .refine(isP256PublicKey, { error: 'use chaves públicas EC P-256 (PEM) em base64' }),
    ),
  );

/** No `.env`, variável opcional sem valor fica como texto vazio. */
const emptyAsMissing = (value: unknown) => (value === '' ? undefined : value);

const workerShape = {
  NODE_ENV: nodeEnvSchema,
  /** Ambiente de publicação. Staging também roda com `NODE_ENV=production`. */
  APP_ENV: z.preprocess(emptyAsMissing, appEnvSchema.optional()),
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
    REDIS_URL: redisUrlSchema,
    /** Liga o uso do `X-Real-IP` no rate limit. Só atrás de um proxy que sobrescreva o cabeçalho. */
    TRUST_PROXY: z
      .enum(['true', 'false'])
      .default('false')
      .transform((value) => value === 'true'),
    /** Endereço do painel, onde abrem os links dos e-mails. */
    WEB_BASE_URL: httpUrlSchema,
    MAIL_FROM: z.string().min(1),
    /** Obrigatória em staging e produção. Sem ela, o envio vai para o Mailpit. */
    RESEND_API_KEY: z.preprocess(emptyAsMissing, z.string().optional()),
    MAILPIT_URL: httpUrlSchema.default('http://localhost:8025'),
    JWT_PRIVATE_KEY: jwtPrivateKeySchema,
    /** Outras chaves aceitas durante a rotação. A pública da chave ativa sai da privada. */
    JWT_PUBLIC_KEYS: z.preprocess((value) => emptyAsMissing(value) ?? '{}', jwtPublicKeysSchema),
    JWT_ACTIVE_KID: z.string().min(1),
    JWT_ISSUER: z.string().min(1).default('upon-api'),
    JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
  })
  .transform(withAppEnv)
  // Os previews do painel mudam de endereço a cada PR. Produção tem endereço fixo.
  .refine((env) => env.APP_ENV !== 'production' || !env.CORS_ORIGINS.some(isWildcardOrigin), {
    path: ['CORS_ORIGINS'],
    error: 'curinga não é aceito em produção',
  })
  .refine((env) => !['staging', 'production'].includes(env.APP_ENV) || env.RESEND_API_KEY, {
    path: ['RESEND_API_KEY'],
    error: 'obrigatória em staging e produção',
  })
  .refine((env) => !Object.hasOwn(env.JWT_PUBLIC_KEYS, env.JWT_ACTIVE_KID), {
    path: ['JWT_PUBLIC_KEYS'],
    error: 'não repita a kid da JWT_ACTIVE_KID',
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
