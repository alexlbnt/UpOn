import { redirect } from '@tanstack/react-router';

import type { Session } from './session';

interface GuardArgs {
  context: { session: Session };
}

/** Para usar no `beforeLoad`: só navegação, sem valor de segurança. */
export function requireSignedIn({ context }: GuardArgs): void {
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o Router redireciona
  if (!context.session.isSignedIn) throw redirect({ to: '/login' });
}

/** Use abaixo de `requireSignedIn`. */
export function requirePlatformAdmin({ context }: GuardArgs): void {
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o Router redireciona
  if (!context.session.isPlatformAdmin) throw redirect({ to: '/' });
}
