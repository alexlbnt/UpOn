import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Fundo e margens de toda tela, fora das áreas do sistema (entalhe, barra de gestos). */
export function Screen({ children }: { children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background" style={{ paddingTop: top, paddingBottom: bottom }}>
      <View className="flex-1 gap-4 p-6">{children}</View>
    </View>
  );
}
