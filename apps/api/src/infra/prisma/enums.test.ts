import { PlatformRole, SessionClient, UserStatus } from '@upon/contracts';
import { expect, it } from 'vitest';

import * as prismaEnums from '../../generated/prisma/enums.js';

it('os enums do banco são iguais aos do contrato', () => {
  expect({ ...prismaEnums }).toEqual({ PlatformRole, SessionClient, UserStatus });
});
