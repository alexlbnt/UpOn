import { useHealthLive } from '@upon/api-client';
import { formatDateTime } from '@upon/domain-rules';

import { env } from '@/shared/lib/env';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

/** Provisória: mostra que painel e API conversam. */
export function HomePage() {
  // Sem novas tentativas automáticas: quem repete é o botão.
  const health = useHealthLive({ query: { retry: false } });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Painel UPON</h1>
      <Card>
        <CardHeader>
          <CardTitle>Versões</CardTitle>
          <CardDescription>Versão do painel: {env.appVersion}</CardDescription>
        </CardHeader>
        <CardContent>
          {health.isFetching ? (
            <p role="status">Consultando a API…</p>
          ) : health.isError ? (
            <div className="flex flex-col items-start gap-3">
              <p role="alert" className="text-destructive">
                Não foi possível falar com a API em {env.apiUrl}.
              </p>
              <Button onClick={() => void health.refetch()}>Tentar de novo</Button>
            </div>
          ) : (
            <>
              <p>Versão da API: {health.data?.version}</p>
              <p className="text-sm text-muted-foreground">
                Verificado em {formatDateTime(new Date(health.dataUpdatedAt))}
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
