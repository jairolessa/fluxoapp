import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import NoticeHost from '../src/components/NoticeHost';
import { SessionProvider, useSession } from '../src/context/SessionContext';
import { colors } from '../src/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {
});

const AUTH_ROUTES = new Set(['register', 'forgot-password']);
const PUBLIC_ROUTES = new Set(['termos']);

function useAuthRedirect() {
  const { user, loading } = useSession();
  const segments = useSegments();
  const router = useRouter();
  const firstSegment: string | undefined = segments[0];

  useEffect(() => {
    if (loading) return;
    if (firstSegment && PUBLIC_ROUTES.has(firstSegment)) return;
    const inAuthArea = firstSegment === undefined || AUTH_ROUTES.has(firstSegment);
    if (!user && !inAuthArea) router.replace('/');
    else if (user && inAuthArea) router.replace(user.preferredName ? '/home' : '/personalize-name');
  }, [loading, user, firstSegment, router]);

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync().catch(() => undefined);
  }, [loading]);
}

function RootNavigator() {
  useAuthRedirect();
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: colors.navy } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="personalize-name" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="orcamento-editar" />
      <Stack.Screen name="categorias" />
      <Stack.Screen name="termos" />
      <Stack.Screen name="excluir-conta" />
      <Stack.Screen name="transaction/[id]" />
      <Stack.Screen name="transaction/[id]/category" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SessionProvider>
        {/* No navegador de computador, mantém a largura de um celular centralizada. */}
        <View style={styles.page}>
          <View style={styles.app}>
            <RootNavigator />
            <NoticeHost />
          </View>
        </View>
      </SessionProvider>
    </SafeAreaProvider>
  );
}

const WEB_MAX_WIDTH = 520;

const styles = StyleSheet.create({
  page: { alignItems: 'center', backgroundColor: colors.navy, flex: 1 },
  app: { flex: 1, maxWidth: Platform.OS === 'web' ? WEB_MAX_WIDTH : undefined, width: '100%' },
});
