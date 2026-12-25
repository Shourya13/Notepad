import '../global.css';
import 'react-native-gesture-handler';

import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
} from '@expo-google-fonts/geist';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ShareIntentProvider } from 'expo-share-intent';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { NotepadStoreProvider } from '@/features/notepad/notepad-store-provider';
import { DriveSyncProvider } from '@/features/sync/drive-sync-provider';
import { useAppTheme } from '@/hooks/use-app-theme';

function ThemedNavigator() {
  const { themeStyle, colors, isDark } = useAppTheme();
  const [fontsLoaded] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
  });

  if (!fontsLoaded) {
    return <View style={[{ flex: 1, backgroundColor: colors.background }, themeStyle]} />;
  }

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }, themeStyle]}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="themes" options={{ headerShown: false }} />
          <Stack.Screen name="sync" options={{ headerShown: false }} />
          <Stack.Screen name="oauthredirect" options={{ headerShown: false }} />
          <Stack.Screen name="recipe/[id]" options={{ headerShown: false }} />
        </Stack>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </GestureHandlerRootView>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ShareIntentProvider>
      <NotepadStoreProvider>
        <DriveSyncProvider>
          <ThemedNavigator />
        </DriveSyncProvider>
      </NotepadStoreProvider>
    </ShareIntentProvider>
  );
}
