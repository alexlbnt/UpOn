// @ts-check
import noCrossModuleInfra from './no-cross-module-infra.js';

/** Plugin local com as regras de arquitetura do UPON. */
const plugin = {
  meta: { name: 'eslint-plugin-upon' },
  rules: {
    'no-cross-module-infra': noCrossModuleInfra,
  },
};

export default plugin;
