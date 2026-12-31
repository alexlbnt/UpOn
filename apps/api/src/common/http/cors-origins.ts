const WILDCARD_PREFIX = 'https://*.';

export const isWildcardOrigin = (origin: string) => origin.includes('*');

/**
 * Só `https://*.projeto.pages.dev`: um curinga, no início e com ao menos três partes depois dele.
 * Com `*.pages.dev`, o site de qualquer pessoa hospedado lá seria aceito.
 */
export const isValidWildcardOrigin = (origin: string) =>
  /^https:\/\/\*(\.[a-z0-9-]+){3,}$/.test(origin);

/**
 * Origens do `CORS_ORIGINS`, já validadas, no formato do @fastify/cors. O curinga vale um só nível;
 * nele só há letras, números, `-` e `.`, então basta escapar o ponto.
 */
export const toCorsMatchers = (origins: readonly string[]): (string | RegExp)[] =>
  origins.map((origin) =>
    isWildcardOrigin(origin)
      ? new RegExp(
          `^https://[a-z0-9-]+\\.${origin.slice(WILDCARD_PREFIX.length).replaceAll('.', '\\.')}$`,
        )
      : origin,
  );

/** Mesma comparação do CORS, para quem precisa recusar a requisição, e não só esconder a resposta. */
export const isAllowedOrigin = (origins: readonly string[], origin: string): boolean =>
  toCorsMatchers(origins).some((matcher) =>
    typeof matcher === 'string' ? matcher === origin : matcher.test(origin),
  );
