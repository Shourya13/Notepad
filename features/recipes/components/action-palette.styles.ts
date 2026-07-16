import { StyleSheet } from 'react-native';

import { Fonts } from '@/constants/theme';

export const actionPaletteStyles = StyleSheet.create({
  wrap: {
    paddingTop: 10,
    paddingBottom: 14,
    paddingHorizontal: 18,
    gap: 8,
    boxShadow: '0px -3px 8px rgba(0, 0, 0, 0.10)',
    elevation: 8,
  },
  title: {
    fontSize: 11,
    fontFamily: Fonts.mono,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  scroll: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 18,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.06)',
    elevation: 1,
  },
  chipLabel: {
    fontSize: 13,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
  },
});
