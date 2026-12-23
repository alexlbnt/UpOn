// @ts-check
/** Escopos = apps e pacotes do monorepo, mais repo, docs e adr (CLAUDE.md, §4.3). */
const scopes = [
  'api',
  'mobile',
  'admin',
  'contracts',
  'api-client',
  'domain-rules',
  'design-tokens',
  'config',
  'infra',
  'repo',
  'docs',
  'adr',
];

/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', scopes],
    'scope-empty': [2, 'never'],
  },
};
