import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ScreenHeader } from '@/features/navigation/screen-header';
import { useDriveSync } from '@/features/sync/drive-sync-provider';
import { useAppTheme } from '@/hooks/use-app-theme';

const formatSyncedAt = (timestamp: number | null) =>
  timestamp ? new Date(timestamp).toLocaleString() : 'not yet';

export default function SyncSettingsScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const {
    status,
    email,
    lastSyncedAt,
    hasPendingChanges,
    error,
    isAvailable,
    unavailableReason,
    signIn,
    signOut,
    syncNow,
  } = useDriveSync();

  const connected = status !== 'signed-out';
  const syncing = status === 'syncing';
  const offline = status === 'offline';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScreenHeader
        title="Backup"
        subtitle="Saved to a private folder in your Google Drive"
        onBack={() => router.back()}
      />

      <ScrollView contentContainerClassName="gap-4 px-5 pb-10 pt-2" showsVerticalScrollIndicator={false}>
        <View className="gap-4 rounded-2xl border border-border bg-card p-5">
          <View className="flex-row items-center gap-4">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-secondary">
              <Icon
                name={connected && !offline ? 'cloud' : 'cloud-off'}
                size={22}
                className={connected && !offline ? 'text-primary' : 'text-muted-foreground'}
              />
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="font-sans-semibold text-base">
                {offline ? 'Offline' : connected ? 'Connected to Google Drive' : 'Not connected'}
              </Text>
              <Text className="text-sm text-muted-foreground">
                {offline
                  ? `${email ?? 'Signed in'}. Changes are saved on this device and will sync automatically when you're back online.`
                  : connected
                    ? (email ?? 'Signed in')
                    : 'Sign in once and everything syncs automatically across your devices.'}
              </Text>
            </View>
            {syncing ? <ActivityIndicator color={colors.primary} /> : null}
          </View>

          {connected ? (
            <Text className="text-sm text-muted-foreground">
              {syncing
                ? 'Syncing…'
                : `${hasPendingChanges ? 'Changes waiting to sync. ' : ''}Last synced: ${formatSyncedAt(lastSyncedAt)}`}
            </Text>
          ) : null}

          {error ? (
            <View className="rounded-xl border border-destructive/40 bg-destructive/10 p-3">
              <Text className="text-sm text-destructive">{error}</Text>
            </View>
          ) : null}

          {!isAvailable && !connected ? (
            <View className="gap-1.5 rounded-xl bg-secondary p-3">
              <Text className="font-sans-semibold text-sm">Google sign-in isn&apos;t set up yet</Text>
              <Text className="text-sm">{unavailableReason}</Text>
              <Text className="text-sm text-muted-foreground">
                Put your OAuth client ID in a .env file in the project root (see .env.example), restart
                the dev server, and the button below will work. Full steps: README, &quot;Google Drive
                sync&quot;.
              </Text>
            </View>
          ) : null}

          <View className="flex-row flex-wrap gap-3">
            {connected ? (
              <>
                <Button disabled={syncing} onPress={() => void syncNow()}>
                  <Icon name="refresh-cw" size={18} className="text-primary-foreground" />
                  <Text>Sync now</Text>
                </Button>
                <Button variant="outline" onPress={() => void signOut()}>
                  <Text>Sign out</Text>
                </Button>
              </>
            ) : (
              <Button disabled={!isAvailable} onPress={() => void signIn()}>
                <Icon name="log-in" size={18} className="text-primary-foreground" />
                <Text>Sign in with Google</Text>
              </Button>
            )}
          </View>
        </View>

        <Text className="px-1 text-sm leading-5 text-muted-foreground">
          Sync is automatic: right after you sign in, a few seconds after every change, when you open
          the app, and as soon as you&apos;re back online. Without a connection everything is kept on
          this device. Your notes, todos, shopping lists, links and recipes are stored as one file in
          this app&apos;s hidden Drive folder; the app can&apos;t see any other file in your Drive.
          Theme settings stay on each device. Signing out keeps your local data.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
