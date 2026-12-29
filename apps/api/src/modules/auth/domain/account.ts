import { type PlatformRole, UserStatus } from '@upon/contracts';

import { accountSuspended, invalidCredentials } from './errors.js';

/** O que o login precisa saber da conta. */
export interface Account {
  id: string;
  passwordHash: string;
  status: UserStatus;
  platformRole: PlatformRole;
}

/** Chame só depois de conferir a senha. E-mail não verificado não impede o login (RN07). */
export function assertCanLogin({ status }: Pick<Account, 'status'>): void {
  if (status === UserStatus.SUSPENDED) throw accountSuspended();
  if (status !== UserStatus.ACTIVE) throw invalidCredentials();
}
