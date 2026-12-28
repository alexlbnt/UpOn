import { Link, type LinkProps, Outlet } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  to: NonNullable<LinkProps['to']>;
  label: string;
  icon: LucideIcon;
}

interface PanelLayoutProps {
  title: string;
  nav: NavItem[];
}

/** Sidebar e topo das áreas internas. Em telas estreitas, a sidebar vai para cima. */
export function PanelLayout({ title, nav }: PanelLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-4 border-b bg-muted p-4 md:w-60 md:border-r md:border-b-0">
        <Link to="/" className="px-3 text-lg font-bold">
          UPON
        </Link>
        <nav aria-label={title} className="flex gap-1 md:flex-col">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent aria-[current=page]:bg-accent"
            >
              <Icon aria-hidden className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b px-6 py-4 font-medium">{title}</header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
