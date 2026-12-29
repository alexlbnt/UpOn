import { ConsentType, PlatformRole, SessionClient, UserStatus } from '@upon/contracts';
import { expect, it } from 'vitest';

import * as prismaEnums from '../../generated/prisma/enums.js';
import { AuthTokenPurpose } from '../../modules/auth/domain/auth-token.js';

it('os enums do banco são iguais aos do contrato e do domínio', () => {
  expect({ ...prismaEnums }).toEqual({
    PlatformRole,
    SessionClient,
    UserStatus,
    ConsentType,
    AuthTokenPurpose,
  });
});
