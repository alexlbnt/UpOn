// @ts-check
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';

import rule, { targetInfraModule } from './no-cross-module-infra.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: { parser: tseslint.parser, ecmaVersion: 'latest', sourceType: 'module' },
});

const OFFERS_APP = '/repo/apps/api/src/modules/offers/application/create-offer.ts';

ruleTester.run('no-cross-module-infra', rule, {
  valid: [
    // mesma camada infra do próprio módulo
    { filename: OFFERS_APP, code: "import { OfferRepo } from '../infra/offer.repo';" },
    // aplicação de outro módulo é permitida
    {
      filename: OFFERS_APP,
      code: "import { GetCompany } from '../../companies/application/get-company';",
    },
    // arquivo fora de modules/ não é verificado
    {
      filename: '/repo/apps/api/src/main.ts',
      code: "import { X } from './modules/offers/infra/x';",
    },
    // pacote externo com "infra" no nome
    { filename: OFFERS_APP, code: "import x from 'infra-lib';" },
    // Windows: separadores invertidos
    {
      filename: 'C:\\repo\\apps\\api\\src\\modules\\offers\\http\\offers.controller.ts',
      code: "import { OfferRepo } from '../infra/offer.repo';",
    },
  ],
  invalid: [
    {
      filename: OFFERS_APP,
      code: "import { CompanyRepo } from '../../companies/infra/company.repo';",
      errors: [{ messageId: 'crossModuleInfra', data: { current: 'offers', target: 'companies' } }],
    },
    {
      filename: OFFERS_APP,
      code: "import type { CompanyRow } from '../../companies/infra';",
      errors: [{ messageId: 'crossModuleInfra' }],
    },
    {
      filename: OFFERS_APP,
      code: "export * from '../../companies/infra/company.repo';",
      errors: [{ messageId: 'crossModuleInfra' }],
    },
    {
      filename: OFFERS_APP,
      code: "const m = await import('../../companies/infra/company.repo');",
      errors: [{ messageId: 'crossModuleInfra' }],
    },
    // alias absoluto
    {
      filename: OFFERS_APP,
      code: "import { CompanyRepo } from '@/modules/companies/infra/company.repo';",
      errors: [{ messageId: 'crossModuleInfra' }],
    },
  ],
});

describe('targetInfraModule', () => {
  it('resolve caminhos relativos a partir do arquivo', ({ expect }) => {
    expect(targetInfraModule(OFFERS_APP, '../../companies/infra/x')).toBe('companies');
    expect(targetInfraModule(OFFERS_APP, '../infra/x')).toBe('offers');
    expect(targetInfraModule(OFFERS_APP, '../domain/offer')).toBeNull();
  });
});
