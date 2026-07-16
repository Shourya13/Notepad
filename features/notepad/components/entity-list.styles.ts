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
    paddingBottom: 116,
    gap: Spacing.sm + 2,
  },
  emptyState: {
    borderRadius: BorderRadius.lg,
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
    gap: Spacing.sm,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    paddingLeft: Spacing.sm,
    paddingRight: Spacing.xs,
    paddingVertical: Spacing.sm,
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
    gap: 2,
  },
  groupTitle: {
    fontSize: FontSizes.base,
    lineHeight: 20,
    fontWeight: '600',
  },
  groupMeta: {
    fontSize: 11,
    lineHeight: 14,
    opacity: 0.75,
  },
  groupMenuButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupItems: {
    gap: Spacing.sm + 2,
    paddingLeft: Spacing.sm,
  },
});
