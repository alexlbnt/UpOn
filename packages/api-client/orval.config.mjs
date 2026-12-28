// @ts-check
import { readdir, writeFile } from 'node:fs/promises';

import { defineConfig } from 'orval';

// O `pnpm api:check` gera a partir de outro openapi.json e em outra pasta de `src/`, para comparar.
const input = process.env.UPON_OPENAPI_FILE ?? '../../docs/api/openapi.json';
const output = process.env.UPON_CLIENT_DIR ?? 'src/generated';

const header = [
  '@generated pelo Orval a partir de docs/api/openapi.json.',
  'Não edite: rode `pnpm api:generate` na raiz.',
];

/** Com `indexFiles: false` o Orval não cria o índice: exporta aqui o arquivo de cada tag. */
async function writeIndex() {
  const entries = await readdir(output, { withFileTypes: true });
  const tags = entries.filter((entry) => entry.isDirectory() && entry.name !== 'model');
  const lines = tags.map(({ name }) => `export * from './${name}/${name}.js';\n`).sort();
  const comment = `/**\n${header.map((line) => ` * ${line}\n`).join('')} */\n`;
  await writeFile(`${output}/index.ts`, comment + lines.join(''));
}

export default defineConfig({
  upon: {
    input,
    output: {
      mode: 'tags-split',
      target: `${output}/endpoints.ts`,
      schemas: `${output}/model`,
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      // Cada tipo é importado do próprio arquivo: `../model` (pasta) não resolve em ESM.
      indexFiles: false,
      // NodeNext: os imports gerados saem com `.js`.
      tsconfig: './tsconfig.json',
      override: {
        // Sem a versão da API, para um release não mudar todos os arquivos.
        header: () => header,
        // Só tipos: os valores dos enums vêm de @upon/contracts.
        enumGenerationType: 'union',
        mutator: { path: './src/http/request.ts', name: 'request' },
        // O hook devolve o corpo; erro HTTP vira ApiError.
        fetch: { includeHttpResponseReturnType: false },
      },
    },
    hooks: { afterAllFilesWrite: writeIndex },
  },
});
