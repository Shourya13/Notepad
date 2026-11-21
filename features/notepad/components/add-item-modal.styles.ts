import { StyleSheet } from 'react-native';

import { Fonts } from '@/constants/theme';
import { BorderRadius, FontSizes, Shadows, Spacing } from '@/lib/design-tokens';

export const addItemModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayTap: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.xl + 2,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.sm,
    ...Shadows.elevated,
    borderTopWidth: 0,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.sm,
    opacity: 0.25,
    backgroundColor: '#888',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  sheetTitle: {
    fontSize: 24,
    lineHeight: 32,
    fontFamily: Fonts.display,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Material filled text field.
  input: {
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg + 2,
    paddingVertical: Spacing.md + 4,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: Fonts.sans,
  },
  textArea: {
    minHeight: 140,
    maxHeight: 220,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
  },
  bannerText: {
    flex: 1,
    fontSize: FontSizes.sm,
    lineHeight: 20,
    fontFamily: Fonts.sans,
  },
  // Round save button (a circular check), aligned to the right like the add button.
  submitButton: {
    alignSelf: 'flex-end',
    marginTop: Spacing.md,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 3px 10px rgba(0, 0, 0, 0.25)',
    elevation: 6,
  },
});
