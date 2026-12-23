// @ts-check
import path from 'node:path';

/**
 * Proíbe que um módulo do backend importe a camada `infra/` de OUTRO módulo
 * (`src/modules/<módulo>/{http,application,domain,infra}`, CLAUDE.md).
 * Módulos conversam pela camada de aplicação, nunca pelo repositório Prisma alheio.
 *
 * Funciona com imports relativos e com aliases que contenham `modules/<nome>/infra`.
 */

const FILE_MODULE = /^(.*\/modules\/)([^/]+)\//;
const SPEC_INFRA = /(?:^|\/)modules\/([^/]+)\/infra(?:\/|$)/;

/** @param {string} p */
const toPosix = (p) => p.replaceAll('\\', '/');

/**
 * Nome do módulo cuja camada infra o import alcança, ou `null`.
 * @param {string} filename caminho do arquivo que importa (posix)
 * @param {string} spec especificador do import
 * @returns {string | null}
 */
export function targetInfraModule(filename, spec) {
  const target = spec.startsWith('.')
    ? path.posix.normalize(path.posix.join(path.posix.dirname(filename), spec))
    : spec;
  const match = SPEC_INFRA.exec(target);
  return match ? (match[1] ?? null) : null;
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Proíbe importar a camada infra de outro módulo do backend.',
    },
    schema: [],
    messages: {
      crossModuleInfra:
        "O módulo '{{current}}' não pode importar a camada infra do módulo '{{target}}'. Use a camada de aplicação dele.",
    },
  },
  create(context) {
    const filename = toPosix(context.filename);
    const fileMatch = FILE_MODULE.exec(filename);
    if (!fileMatch) return {};
    const current = fileMatch[2];

    /** @param {{ type: string; value?: unknown } | null | undefined} source */
    const check = (source) => {
      if (!source || source.type !== 'Literal' || typeof source.value !== 'string') return;
      const target = targetInfraModule(filename, source.value);
      if (target && target !== current) {
        context.report({
          node: source,
          messageId: 'crossModuleInfra',
          data: { current: current ?? '', target },
        });
      }
    };

    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
    };
  },
};

export default rule;
