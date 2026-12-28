import { useHealthLive } from '@upon/api-client';
import { formatDateTime } from '@upon/domain-rules';
import { ActivityIndicator, View } from 'react-native';

import { env } from '@/shared/lib/env';
import { Button, Screen, Text } from '@/shared/ui';

/** Provisória: mostra que app e API conversam. Dá lugar à tela Explorar. */
export function HomeScreen() {
  // Sem novas tentativas automáticas: quem repete é o botão.
  const health = useHealthLive({ query: { retry: false } });

  return (
    <Screen>
      <Text accessibilityRole="header" variant="title">
        UPON
      </Text>
      <Text>Versão do app: {env.appVersion}</Text>
      {health.isFetching ? (
        <ActivityIndicator accessibilityLabel="Consultando a API" />
      ) : health.isError ? (
        <View className="gap-4">
          <Text accessibilityRole="alert" variant="error">
            Não foi possível falar com a API.
          </Text>
          <Text variant="muted">{env.apiUrl}</Text>
          <Button label="Tentar de novo" onPress={() => void health.refetch()} />
        </View>
      ) : (
        <View className="gap-1">
          <Text>Versão da API: {health.data?.version}</Text>
          <Text variant="muted">
            Verificado em {formatDateTime(new Date(health.dataUpdatedAt))}
          </Text>
        </View>
      )}
    </Screen>
  );
}
