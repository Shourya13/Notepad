import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fonts } from '@/constants/theme';
import { useDriveSync } from '@/features/sync/drive-sync-provider';
import { useAppTheme } from '@/hooks/use-app-theme';

const formatSyncedAt = (timestamp: number | null) =>
  timestamp ? new Date(timestamp).toLocaleString() : 'not yet';

export default function SyncSettingsScreen() {
  const router = useRouter();
  const { palette, isDark } = useAppTheme();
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
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]} edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={styles.headerRow}>
        <Pressable
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={[styles.backButton, { borderColor: palette.border, backgroundColor: palette.panel }]}>
          <MaterialIcons name="arrow-back" size={18} color={palette.text} />
        </Pressable>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.headerTitle, { color: palette.text, fontFamily: Fonts.display }]}>
            Backup
          </Text>
          <Text style={[styles.headerSubtext, { color: palette.muted, fontFamily: Fonts.sans }]}>
            Saved to a private folder in your Google Drive
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.panel }]}>
          <View style={styles.statusRow}>
            <MaterialIcons
              name={connected && !offline ? 'cloud-done' : 'cloud-off'}
              size={22}
              color={connected && !offline ? palette.success : palette.muted}
            />
            <View style={styles.statusTextWrap}>
              <Text style={[styles.statusTitle, { color: palette.text, fontFamily: Fonts.rounded }]}>
                {offline
                  ? 'Offline'
                  : connected
                    ? 'Connected to Google Drive'
                    : 'Not connected'}
              </Text>
              <Text style={[styles.statusSubtext, { color: palette.muted, fontFamily: Fonts.sans }]}>
                {offline
                  ? `${email ?? 'Signed in'} · changes are saved on this device and will sync automatically when you're back online`
                  : connected
                    ? (email ?? 'Signed in')
                    : 'Sign in once and everything syncs automatically across your devices.'}
              </Text>
            </View>
            {syncing ? <ActivityIndicator color={palette.accent} /> : null}
          </View>

          {connected ? (
            <Text style={[styles.metaText, { color: palette.muted, fontFamily: Fonts.sans }]}>
              {syncing
                ? 'Syncing…'
                : `${hasPendingChanges ? 'Changes waiting to sync. ' : ''}Last synced: ${formatSyncedAt(lastSyncedAt)}`}
            </Text>
          ) : null}

          {error ? (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: palette.dangerSoft, borderColor: palette.danger },
              ]}>
              <Text style={[styles.errorText, { color: palette.danger, fontFamily: Fonts.sans }]}>
                {error}
              </Text>
            </View>
          ) : null}

          {!isAvailable && !connected ? (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: palette.accentSoft, borderColor: palette.accent, gap: 6 },
              ]}>
              <Text style={[styles.setupTitle, { color: palette.text, fontFamily: Fonts.rounded }]}>
                Google sign-in isn&apos;t set up yet
              </Text>
              <Text style={[styles.errorText, { color: palette.text, fontFamily: Fonts.sans }]}>
                {unavailableReason}
              </Text>
              <Text style={[styles.errorText, { color: palette.muted, fontFamily: Fonts.sans }]}>
                Put your OAuth client ID in a .env file in the project root (see .env.example), restart
                the dev server, and the button below will work. Full steps: README, &quot;Google Drive
                sync&quot;.
              </Text>
            </View>
          ) : null}

          <View style={styles.buttonRow}>
            {connected ? (
              <>
                <Pressable
                  disabled={syncing}
                  onPress={() => void syncNow()}
                  style={[
                    styles.button,
                    { backgroundColor: palette.accent, opacity: syncing ? 0.6 : 1 },
                  ]}>
                  <MaterialIcons name="sync" size={18} color="#fff" />
                  <Text style={[styles.buttonText, { color: '#fff', fontFamily: Fonts.rounded }]}>
                    Sync now
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => void signOut()}
                  style={[styles.button, { borderColor: palette.border, borderWidth: 1 }]}>
                  <Text style={[styles.buttonText, { color: palette.text, fontFamily: Fonts.rounded }]}>
                    Sign out
                  </Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                disabled={!isAvailable}
                onPress={() => void signIn()}
                style={[
                  styles.button,
                  { backgroundColor: palette.accent, opacity: isAvailable ? 1 : 0.4 },
                ]}>
                <MaterialIcons name="login" size={18} color="#fff" />
                <Text style={[styles.buttonText, { color: '#fff', fontFamily: Fonts.rounded }]}>
                  Sign in with Google
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        <Text style={[styles.footnote, { color: palette.muted, fontFamily: Fonts.sans }]}>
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

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 6,
  },
  backButton: {
    width: 38,
    height: 38,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: { flex: 1 },
  headerTitle: { fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  headerSubtext: { fontSize: 12, lineHeight: 17, marginTop: 1 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 40, gap: 14 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 14 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusTextWrap: { flex: 1, gap: 2 },
  statusTitle: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  statusSubtext: { fontSize: 13, lineHeight: 18 },
  metaText: { fontSize: 13, lineHeight: 18 },
  errorBox: { borderWidth: 1, borderRadius: 12, padding: 12 },
  errorText: { fontSize: 13, lineHeight: 18 },
  setupTitle: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 22,
  },
  buttonText: { fontSize: 14, fontWeight: '600' },
  footnote: { fontSize: 12, lineHeight: 18, paddingHorizontal: 4 },
});
