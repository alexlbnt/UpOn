import { createFileRoute } from '@tanstack/react-router';

import { PlaceholderPage } from '@/shared/ui/placeholder-page';

export const Route = createFileRoute('/_authenticated/admin/')({
  component: () => (
    <PlaceholderPage title="Administração da plataforma">
      Aqui vão ficar a aprovação de estabelecimentos e as categorias.
    </PlaceholderPage>
  ),
});
