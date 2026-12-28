import { createRouter, type RouterHistory } from '@tanstack/react-router';

import { routeTree } from './routeTree.gen';
import type { Session } from './session/session';

interface AppRouterOptions {
  session: Session;
  /** Só nos testes. */
  history?: RouterHistory;
}

export function createAppRouter({ session, history }: AppRouterOptions) {
  return createRouter({ routeTree, context: { session }, ...(history && { history }) });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
