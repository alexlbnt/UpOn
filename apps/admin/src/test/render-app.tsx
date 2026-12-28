import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { render } from '@testing-library/react';

import { createAppRouter } from '@/router';
import type { Session } from '@/session/session';

const VISITOR: Session = { isSignedIn: false, isPlatformAdmin: false };

/** Abre o painel inteiro numa rota, com a sessão dada. */
export function renderApp(path: string, session: Partial<Session> = {}) {
  const router = createAppRouter({
    session: { ...VISITOR, ...session },
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}
