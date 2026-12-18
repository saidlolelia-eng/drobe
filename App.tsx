import { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import { NavigationProvider } from './src/navigation';
import { AppNavigator } from './src/AppNavigator';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { DrobeyMascot } from './src/components/DrobeyMascot';
import { AppText } from './src/components/AppText';
import { ToastHost } from './src/components/ToastHost';
import { useAppStore } from './src/store/useAppStore';
import { useTheme } from './src/theme';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
  });
  const hydrated = useAppStore((s) => s.hydrated);
  const hydrate = useAppStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  if (fontError) console.warn('[Drobe] Font loading error:', fontError);
  const ready = (fontsLoaded || Boolean(fontError)) && hydrated;

  return (
    <SafeAreaProvider>
      <NavigationProvider>
        <AppFrame ready={ready} />
      </NavigationProvider>
    </SafeAreaProvider>
  );
}

function AppFrame({ ready }: { ready: boolean }) {
  const { colors, dark } = useTheme();

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const shell = dark ? '#111111' : '#FFFFFF';
    document.documentElement.style.backgroundColor = shell;
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.body.style.backgroundColor = shell;
    const rootEl = document.getElementById('root');
    if (rootEl) rootEl.style.backgroundColor = shell;
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', dark ? '#111111' : '#FFFFFF');
    });
    document.querySelectorAll('meta[name="apple-mobile-web-app-status-bar-style"]').forEach((meta) => {
      meta.setAttribute('content', dark ? 'black-translucent' : 'default');
    });
  }, [dark]);

  return (
    <View style={[styles.outer, { backgroundColor: dark ? '#111111' : '#FFFFFF' }]}>
      <View style={[styles.app, { backgroundColor: colors.background }]}>
        {ready ? <RootContent /> : <LoadingView />}
        <ToastHost />
      </View>
      <StatusBar style={dark ? 'light' : 'dark'} />
    </View>
  );
}

function RootContent() {
  const onboarded = useAppStore((s) => s.profile.onboarded);
  return onboarded ? <AppNavigator /> : <OnboardingScreen />;
}

function LoadingView() {
  const { colors } = useTheme();
  return (
    <View style={[styles.loading, { backgroundColor: colors.background }]}>
      <DrobeyMascot size={132} tile tileColor={colors.accentSoft} />
      <AppText variant="display" style={{ marginTop: 18 }}>
        Drobe
      </AppText>
      <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 4 }}>
        Your wardrobe. Reimagined.
      </AppText>
      <ActivityIndicator color={colors.accentDeep} style={{ marginTop: 24 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    alignItems: 'center',
  },
  app: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 0 60px rgba(35, 25, 60, 0.10)' } as object)
      : null),
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
});
