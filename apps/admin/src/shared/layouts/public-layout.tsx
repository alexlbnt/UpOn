import { Link, Outlet } from '@tanstack/react-router';

import { Button } from '@/shared/ui/button';

export function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <Link to="/" className="text-lg font-bold">
          UPON
        </Link>
        <Button asChild variant="outline">
          <Link to="/login">Entrar</Link>
        </Button>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-6 py-12">
        <Outlet />
      </main>
    </div>
  );
}
