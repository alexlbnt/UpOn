import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router';

import type { Session } from '@/session/session';
import { Button } from '@/shared/ui/button';

export const Route = createRootRouteWithContext<{ session: Session }>()({
  component: Outlet,
  notFoundComponent: NotFound,
});

function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-start gap-4 p-6">
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="text-muted-foreground">O endereço pode ter mudado ou estar errado.</p>
      <Button asChild>
        <Link to="/">Ir para o início</Link>
      </Button>
    </main>
  );
}
