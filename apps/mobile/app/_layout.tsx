import '../global.css';

import * as Sentry from '@sentry/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSession } from '@/session';
import { setupApi } from '@/shared/lib/api';
import { queryClient } from '@/shared/lib/query-client';
import { setupSentry } from '@/shared/lib/sentry';

// Sem isto, abrir o app sem caminho na URL (caso do Expo Go) cai no primeiro grupo em ordem alfabética.
export const unstable_settings = { initialRouteName: '(public)' };

setupSentry();
setupApi();

function RootLayout() {
  const { isSignedIn, hasMerchantAccess } = useSession();

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(public)" />
          <Stack.Protected guard={!isSignedIn}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
          <Stack.Protected guard={isSignedIn} redirectTo="(auth)">
            <Stack.Screen name="(consumer)" />
          </Stack.Protected>
          <Stack.Protected guard={isSignedIn && hasMerchantAccess}>
            <Stack.Screen name="(merchant)" />
          </Stack.Protected>
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

export default Sentry.wrap(RootLayout);
