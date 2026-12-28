import type { ReactNode } from 'react';

interface PlaceholderPageProps {
  title: string;
  children: ReactNode;
}

/** Provisória: ocupa a rota até a página de verdade existir. */
export function PlaceholderPage({ title, children }: PlaceholderPageProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}
