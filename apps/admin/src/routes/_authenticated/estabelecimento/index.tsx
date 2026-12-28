import { createFileRoute } from '@tanstack/react-router';

import { PlaceholderPage } from '@/shared/ui/placeholder-page';

export const Route = createFileRoute('/_authenticated/estabelecimento/')({
  component: () => (
    <PlaceholderPage title="Seu estabelecimento">
      Aqui vão ficar as unidades, a equipe e as ofertas.
    </PlaceholderPage>
  ),
});
