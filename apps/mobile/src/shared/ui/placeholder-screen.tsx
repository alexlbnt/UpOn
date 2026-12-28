import { Screen } from './screen';
import { Text } from './text';

/** Ocupa a rota até a tela real existir. */
export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <Screen>
      <Text accessibilityRole="header" variant="title">
        {title}
      </Text>
      <Text variant="muted">Em construção.</Text>
    </Screen>
  );
}
