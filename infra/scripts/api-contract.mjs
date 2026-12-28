// @ts-check
// Fluxo do contrato (ADR-005): API compilada → docs/api/openapi.json → Orval → packages/api-client.
//   generate   grava os arquivos versionados
//   check      gera à parte e falha se houver diferença, sem tocar nos arquivos versionados
// Use `pnpm api:generate` e `pnpm api:check`, que compilam a API antes.
import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const clientRoot = join(root, 'packages/api-client');
const openapiFile = join(root, 'docs/api/openapi.json');
const generatedDir = 'src/generated';
// Irmã da pasta real, para os imports relativos do código gerado saírem iguais.
const checkDir = 'src/generated-check';

/**
 * @param {string} openapi arquivo de saída do OpenAPI
 * @param {string} clientDir pasta de saída do Orval, relativa a packages/api-client
 */
function generate(openapi, clientDir) {
  execFileSync(process.execPath, [join(root, 'apps/api/scripts/generate-openapi.mjs'), openapi], {
    stdio: 'inherit',
  });
  execFileSync(process.execPath, ['node_modules/orval/dist/bin/orval.mjs'], {
    cwd: clientRoot,
    stdio: 'inherit',
    env: { ...process.env, UPON_OPENAPI_FILE: openapi, UPON_CLIENT_DIR: clientDir },
  });
}

/** Conteúdo por caminho relativo. @param {string} dir @returns {Promise<Map<string, string>>} */
async function readTree(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []);
  const files = entries.filter((entry) => entry.isFile());
  return new Map(
    await Promise.all(
      files.map(async (entry) => {
        const path = join(entry.parentPath, entry.name);
        const name = path.slice(dir.length + 1).replaceAll('\\', '/');
        return /** @type {const} */ ([name, await readFile(path, 'utf8')]);
      }),
    ),
  );
}

/** Arquivos diferentes, faltando ou sobrando em relação ao que seria gerado agora. */
async function findOutdated() {
  const tempDir = await mkdtemp(join(tmpdir(), 'upon-openapi-'));
  try {
    const freshOpenapi = join(tempDir, 'openapi.json');
    generate(freshOpenapi, checkDir);

    const outdated = [];
    const versioned = await readFile(openapiFile, 'utf8').catch(() => undefined);
    if (versioned !== (await readFile(freshOpenapi, 'utf8')))
      outdated.push('docs/api/openapi.json');

    const [current, fresh] = await Promise.all(
      [generatedDir, checkDir].map((dir) => readTree(join(clientRoot, dir))),
    );
    for (const name of new Set([...current.keys(), ...fresh.keys()])) {
      if (current.get(name) !== fresh.get(name)) {
        outdated.push(`packages/api-client/${generatedDir}/${name}`);
      }
    }
    return outdated;
  } finally {
    await rm(tempDir, { recursive: true, force: true });
    await rm(join(clientRoot, checkDir), { recursive: true, force: true });
  }
}

const [command] = process.argv.slice(2);
if (command === 'generate') {
  generate(openapiFile, generatedDir);
} else if (command === 'check') {
  const outdated = await findOutdated();
  if (outdated.length > 0) {
    console.error(
      `\nContrato desatualizado:\n${outdated.map((file) => `  - ${file}\n`).join('')}` +
        'Rode `pnpm api:generate` e versione o resultado.',
    );
    process.exitCode = 1;
  } else {
    console.log('\nContrato em dia: openapi.json e api-client iguais ao gerado.');
  }
} else {
  throw new Error('Uso: node infra/scripts/api-contract.mjs <generate|check>');
}
