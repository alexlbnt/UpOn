import { UserStatus } from '@upon/contracts';
import { expect, it } from 'vitest';

import { assertCanLogin } from './account.js';

it('conta ativa entra, mesmo sem e-mail verificado (RN07 só bloqueia o resgate)', () => {
  expect(() => assertCanLogin({ status: UserStatus.ACTIVE })).not.toThrow();
});

it.each([
  [UserStatus.SUSPENDED, 'ACCOUNT_SUSPENDED'],
  // Conta excluída não pode ser distinguida de uma que nunca existiu.
  [UserStatus.DELETED, 'INVALID_CREDENTIALS'],
])('conta %s é recusada com %s', (status, code) => {
  expect(() => assertCanLogin({ status })).toThrow(expect.objectContaining({ code }));
});
