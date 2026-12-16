import { Literata_400Regular } from '@expo-google-fonts/literata/400Regular';
import { Literata_600SemiBold } from '@expo-google-fonts/literata/600SemiBold';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { onReminderTap } from '@/lib/notifications';
import { SettingsProvider, useSettings } from '@/state/settings';
import { useAppTheme } from '@/state/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Root() {
  const t = useAppTheme();
  const { ready } = useSettings();
  const [fontsLoaded, fontError] = useFonts({ Literata_400Regular, Literata_600SemiBold });
  const done = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (done) SplashScreen.hideAsync().catch(() => {});
  }, [done]);

  useEffect(() => onReminderTap((url) => router.push(url as never)), []);

  if (!done) return null;
  const lightHeader = !t.dark && t.color === 'white';
  return (
    <>
      <StatusBar style={t.dark ? 'dark' : lightHeader ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <Root />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
