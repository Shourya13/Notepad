import { StyleSheet } from 'react-native';

import { Fonts } from '@/constants/theme';

// Material navigation bar: tonal surface, a pill-shaped indicator behind the active icon.
export const appFooterStyles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    paddingTop: 12,
    paddingBottom: 12,
    boxShadow: '0px -2px 8px rgba(0, 0, 0, 0.08)',
    elevation: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  indicator: {
    width: 64,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.rounded,
  },
});
