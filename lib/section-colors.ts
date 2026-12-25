import type { SectionKey } from '@/features/notepad/types';
import type { UiPalette } from '@/lib/themes';

// Each section is written in its own pen colour. The active section's colour
// replaces the theme accent across the home screen (tabs, add button, row markers).
const PEN_COLORS: Record<SectionKey, { light: string; dark: string }> = {
  notes: { light: '#2D5BE3', dark: '#8FA8FF' },
  todos: { light: '#D13B3B', dark: '#FF8F85' },
  shopping: { light: '#1A8A5C', dark: '#62D6A3' },
  links: { light: '#7A47D6', dark: '#B9A0FF' },
  recipes: { light: '#BF600A', dark: '#FFB766' },
};

export type SectionPalette = UiPalette & {
  // Text/icon colour that stays readable on top of `accent`.
  onAccent: string;
};

export const getPenColor = (section: SectionKey, isDark: boolean) =>
  PEN_COLORS[section][isDark ? 'dark' : 'light'];

const withAlpha = (hex: string, alpha: number) => {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const getSectionPalette = (
  base: UiPalette,
  section: SectionKey,
  isDark: boolean,
): SectionPalette => {
  const accent = getPenColor(section, isDark);
  return {
    ...base,
    accent,
    accentSoft: withAlpha(accent, isDark ? 0.18 : 0.12),
    onAccent: isDark ? '#101114' : '#FFFFFF',
  };
};
