import { StyleSheet } from 'react-native';

import { Fonts } from '@/constants/theme';
import { BorderRadius, FontSizes, Spacing } from '@/lib/design-tokens';

export const entityListStyles = StyleSheet.create({
  listArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: 130,
    gap: Spacing.md - 2,
  },
  emptyState: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSizes.sm,
    lineHeight: 20,
    fontFamily: Fonts.sans,
    textAlign: 'center',
    opacity: 0.7,
  },
  groupBlock: {
    gap: Spacing.md - 2,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
    paddingLeft: Spacing.sm,
    paddingRight: Spacing.xs,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.xs,
    gap: Spacing.xs,
  },
  groupHeaderMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: 2,
  },
  groupTitleBlock: {
    flex: 1,
    gap: 1,
  },
  groupTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  groupMeta: {
    fontSize: 12,
    lineHeight: 16,
  },
  groupMenuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupItems: {
    gap: Spacing.md - 2,
    paddingLeft: Spacing.md,
  },
});
