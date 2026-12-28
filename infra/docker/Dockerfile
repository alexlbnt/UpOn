# Imagem única da API. O processo é escolhido no comando:
#   api    → node dist/main.js   (padrão)
#   worker → node dist/worker.js
# As migrations rodam com a mesma imagem, antes do deploy da api (.railway/railway.ts):
#   ./node_modules/.bin/prisma migrate deploy
#
# Build a partir da raiz do monorepo:
#   docker build -f infra/docker/Dockerfile -t upon-api .

FROM node:26-trixie-slim AS base
# O schema engine do Prisma, usado só pelas migrations, precisa do OpenSSL e de certificados raiz.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

FROM base AS build
WORKDIR /repo

# A mesma versão do pnpm do campo packageManager (o Node 26 não traz o Corepack).
COPY package.json ./
RUN npm install --global "$(node -p "require('./package.json').packageManager")"

# Só os manifestos: a camada de dependências é reaproveitada enquanto eles não mudam.
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/config/package.json packages/config/
COPY packages/contracts/package.json packages/contracts/
# --ignore-scripts: o `prepare` da raiz instala hooks do git, que não existem aqui.
RUN pnpm install --frozen-lockfile --ignore-scripts --filter "@upon/api..."

COPY packages/config packages/config
COPY packages/contracts packages/contracts
COPY apps/api apps/api
RUN pnpm --filter @upon/api prisma:generate \
  && pnpm --filter "@upon/api..." --if-present run build \
  && pnpm --filter @upon/api deploy --prod --legacy --ignore-scripts /out
# O --ignore-scripts também pula o download do schema engine. Sem ele na imagem, a migration tentaria
# baixá-lo na hora do deploy.
RUN cd /out && node "$(node -p "require.resolve('@prisma/engines/package.json', { paths: [require.resolve('prisma/package.json')] }).replace('package.json', 'dist/scripts/postinstall.js')")"

FROM base AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /out ./
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
