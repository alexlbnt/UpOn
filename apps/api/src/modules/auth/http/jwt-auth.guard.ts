import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';

import type { RequestWithUser } from '../../../common/auth/authenticated-user.js';
import { IS_PUBLIC } from '../../../common/decorators/public.js';
import { AuthenticateRequest } from '../application/authenticate-request.js';
import { unauthenticated } from '../domain/errors.js';

/** Guard global: toda rota exige token, menos as marcadas com `@Public()`. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authenticate: AuthenticateRequest,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, targets)) return true;

    const request = context.switchToHttp().getRequest<FastifyRequest & RequestWithUser>();
    const token = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? '')?.[1];
    if (!token) throw unauthenticated();
    request.user = await this.authenticate.execute(token);
    return true;
  }
}
