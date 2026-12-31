import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { PlatformRole } from '@upon/contracts';

import type { RequestWithUser } from '../auth/authenticated-user.js';
import { PLATFORM_ROLES } from '../decorators/platform-roles.js';

/** Guard global, depois do `JwtAuthGuard`: só age onde houver `@PlatformRoles(...)`. */
@Injectable()
export class PlatformRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<PlatformRole[] | undefined>(PLATFORM_ROLES, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles) return true;
    const { user } = context.switchToHttp().getRequest<RequestWithUser>();
    if (user && roles.includes(user.platformRole)) return true;
    throw new ForbiddenException('Você não tem acesso a esta área.');
  }
}
