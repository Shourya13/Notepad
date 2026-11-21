import { StyleSheet } from 'react-native';

import { Fonts } from '@/constants/theme';
import { BorderRadius, Spacing } from '@/lib/design-tokens';

export const indexStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  warningBox: {
    marginHorizontal: Spacing.xl - 2,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 1,
  },
  warningText: {
    fontSize: 13,
    fontFamily: Fonts.sans,
  },
  selectionBar: {
    marginHorizontal: Spacing.lg,
    height: 52,
    borderRadius: 26,
    paddingLeft: Spacing.md + 2,
    paddingRight: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  selectionText: {
    flex: 1,
    fontSize: 14,
    fontFamily: Fonts.rounded,
  },
  selectionGroupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
  },
  selectionGroupText: {
    fontFamily: Fonts.rounded,
    fontSize: 13,
  },
  selectionClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Round, icon-only add button (Material floating action button).
  fabButton: {
    position: 'absolute',
    bottom: 96,
    right: Spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.28)',
    elevation: 8,
  },
});
