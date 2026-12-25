import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { SyncStatus } from '@/features/sync/drive-sync-provider';
import { useAppTheme } from '@/hooks/use-app-theme';
import { cn } from '@/lib/utils';

type Props = {
  title: string;
  subtitle: string;
  syncStatus: SyncStatus;
  onOpenSync: () => void;
  onOpenThemes: () => void;
};

const syncButton = (status: SyncStatus): { icon: IconName | null; dot: string | null; label: string } => {
  switch (status) {
    case 'signed-out':
      return { icon: 'upload-cloud', dot: null, label: 'Back up to Google Drive' };
    case 'syncing':
      return { icon: null, dot: null, label: 'Syncing with Google Drive' };
    case 'offline':
      return { icon: 'cloud-off', dot: 'bg-muted-foreground', label: 'Offline. Changes will sync later' };
    case 'error':
      return { icon: 'alert-circle', dot: 'bg-destructive', label: 'Sync problem. Open backup settings' };
    default:
      return { icon: 'cloud', dot: 'bg-primary', label: 'Synced with Google Drive' };
  }
};

export function AppHeader({ title, subtitle, syncStatus, onOpenSync, onOpenThemes }: Props) {
  const { colors } = useAppTheme();
  const sync = syncButton(syncStatus);

  return (
    <View className="flex-row items-end px-5 pb-4 pt-3">
      <View className="flex-1 gap-0.5">
        <Text numberOfLines={1} className="font-sans-bold text-3xl tracking-tight">
          {title}
        </Text>
        <Text className="text-sm text-muted-foreground">{subtitle}</Text>
      </View>

      <Button accessibilityLabel={sync.label} variant="ghost" size="icon" onPress={onOpenSync}>
        {sync.icon ? (
          <Icon name={sync.icon} size={21} className="text-foreground" />
        ) : (
          <ActivityIndicator size="small" color={colors.primary} />
        )}
        {sync.dot ? (
          <View className={cn('absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-background', sync.dot)} />
        ) : null}
      </Button>
      <Button accessibilityLabel="Appearance" variant="ghost" size="icon" onPress={onOpenThemes}>
        <Icon name="sliders" size={21} className="text-foreground" />
      </Button>
    </View>
  );
}
