/**
 * Colors used by the leftover Expo template components (components/ui, hooks/use-theme-color).
 * The app itself is themed through lib/themes.ts.
 */

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

// Newsreader carries titles and anything the user wrote (note and recipe titles).
// Hanken Grotesk carries all interface text. Loaded in app/_layout.tsx.
export const Fonts = {
  display: 'Newsreader_600SemiBold',
  displayMedium: 'Newsreader_500Medium',
  sans: 'HankenGrotesk_400Regular',
  medium: 'HankenGrotesk_500Medium',
  semibold: 'HankenGrotesk_600SemiBold',
  bold: 'HankenGrotesk_700Bold',
} as const;
