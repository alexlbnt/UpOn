import type { PlatformRole } from '@upon/contracts';

/** Quem fez a requisição, conferido no banco pelo `JwtAuthGuard`. */
export interface AuthenticatedUser {
  id: string;
  sessionId: string;
  platformRole: PlatformRole;
}

/** Requisição depois do guard. Sem `user` nas rotas `@Public()`. */
export interface RequestWithUser {
  user?: AuthenticatedUser;
}
