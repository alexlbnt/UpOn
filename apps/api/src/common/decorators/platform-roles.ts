import { SetMetadata } from '@nestjs/common';
import type { PlatformRole } from '@upon/contracts';

export const PLATFORM_ROLES = 'upon:platform-roles';

/** Restringe a rota, ou o controller, a estes papéis da plataforma. Vale o papel atual do banco. */
export const PlatformRoles = (...roles: [PlatformRole, ...PlatformRole[]]) =>
  SetMetadata(PLATFORM_ROLES, roles);
