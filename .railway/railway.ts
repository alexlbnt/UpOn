/**
 * Infraestrutura do Railway: api, worker e Redis. Passo a passo em docs/OPERACAO.md.
 *
 * - Aplicado à mão (`railway config plan` e depois `apply`), nunca pelo CD. O arquivo descreve o
 *   projeto inteiro: tirar um recurso daqui faz o `apply` APAGÁ-LO.
 * - O código chega pelo `railway up` do CD, por isso os serviços não têm `source`.
 * - `preserve()` = o valor é definido no painel do Railway e o `apply` não mexe nele. O repositório é
 *   público: nenhum valor sensível entra aqui.
 */
import { defineRailway, preserve, project, redis, service } from 'railway/iac';

const build = { builder: 'DOCKERFILE', dockerfilePath: 'infra/docker/Dockerfile' } as const;

export default defineRailway((ctx) => {
  const isProduction = ctx.isEnvironment('production');
  if (!isProduction && !ctx.isEnvironment('staging')) {
    throw new Error('Ambiente do Railway desconhecido: use "staging" ou "production".');
  }

  const commonEnv = {
    NODE_ENV: 'production',
    APP_ENV: isProduction ? 'production' : 'staging',
    LOG_LEVEL: 'info',
  };

  const cache = redis('redis');

  const api = service('api', {
    build,
    start: 'node dist/main.js',
    // Etapa de release: se a migration falhar, a versão nova não sobe e a atual continua no ar.
    preDeploy: './node_modules/.bin/prisma migrate deploy',
    healthcheck: '/v1/health/ready',
    healthcheckTimeout: 120,
    deploy: {
      restartPolicyType: 'ON_FAILURE',
      restartPolicyMaxRetries: 5,
      // Staging dorme sem tráfego (R10). A primeira chamada depois disso demora ou falha.
      sleepApplication: !isProduction,
    },
    env: {
      ...commonEnv,
      PORT: '3000',
      CORS_ORIGINS: preserve(),
      DATABASE_URL: preserve(),
      DIRECT_URL: preserve(),
      REDIS_URL: cache.env.REDIS_URL,
      // A borda do Railway sobrescreve o X-Real-IP. O rate limit por IP depende disso.
      TRUST_PROXY: 'true',
      WEB_BASE_URL: preserve(),
      MAIL_FROM: preserve(),
      RESEND_API_KEY: preserve(),
      JWT_PRIVATE_KEY: preserve(),
      JWT_ACTIVE_KID: preserve(),
      // Opcional: só existe durante a troca da chave (docs/OPERACAO.md).
      JWT_PUBLIC_KEYS: preserve(),
    },
  });

  // Sem HTTP, logo sem healthcheck: o Railway só acompanha se o processo continua de pé.
  const worker = service('worker', {
    build,
    start: 'node dist/worker.js',
    deploy: { restartPolicyType: 'ON_FAILURE', restartPolicyMaxRetries: 5 },
    env: commonEnv,
  });

  return project('upon', { resources: [cache, api, worker] });
});
