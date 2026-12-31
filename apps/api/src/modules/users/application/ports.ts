import type { PlatformRole } from '@upon/contracts';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerifiedAt: Date | null;
  phone: string | null;
  platformRole: PlatformRole;
}

export abstract class UserRepository {
  /** Só para id já autenticado: conta inexistente é erro inesperado. */
  abstract getProfile(id: string): Promise<UserProfile>;
}
