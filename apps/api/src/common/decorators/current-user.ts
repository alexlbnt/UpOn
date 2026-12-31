import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

import type { AuthenticatedUser, RequestWithUser } from '../auth/authenticated-user.js';

/** `@CurrentUser() user: AuthenticatedUser`. Só em rota protegida: numa `@Public()`, é um erro. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const { user } = context.switchToHttp().getRequest<RequestWithUser>();
    if (!user) throw new Error('@CurrentUser() usado numa rota sem autenticação.');
    return user;
  },
);
