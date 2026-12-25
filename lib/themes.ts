import { ColorSchemeName } from 'react-native';

// Themes follow the shadcn/ui token model that React Native Reusables uses. Every colour in the app is
// one of these CSS-variable tokens, applied at the root with NativeWind's vars() (see app/_layout.tsx).
export type ThemeId = 'zinc' | 'slate' | 'blue' | 'violet' | 'rose' | 'orange' | 'amber' | 'green';

export type ThemeMode = 'system' | 'light' | 'dark';

export type ThemePreferences = {
  themeId: ThemeId;
  mode: ThemeMode;
  // Dark mode with true black surfaces, which saves battery on OLED screens.
  pureBlack: boolean;
};

export const THEME_IDS: ThemeId[] = ['zinc', 'slate', 'blue', 'violet', 'rose', 'orange', 'amber', 'green'];

export const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];

export const DEFAULT_THEME_PREFERENCES: ThemePreferences = {
  themeId: 'zinc',
  mode: 'system',
  pureBlack: false,
};

export const TOKEN_NAMES = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'border',
  'input',
  'ring',
] as const;

export type TokenName = (typeof TOKEN_NAMES)[number];

// "H S% L%", the form the CSS variables use.
export type ThemeTokens = Record<TokenName, string>;

type ThemeSpec = {
  title: string;
  subtitle: string;
  // Hue and saturation of the tinted neutrals (backgrounds, borders, muted text).
  hue: number;
  sat: number;
  // The accent colour, one per brightness.
  primaryLight: string;
  primaryDark: string;
};

export const THEME_SPECS: Record<ThemeId, ThemeSpec> = {
  zinc: { title: 'Zinc', subtitle: 'Neutral and calm', hue: 240, sat: 5, primaryLight: '240 6% 10%', primaryDark: '0 0% 98%' },
  slate: { title: 'Slate', subtitle: 'Cool blue-grey', hue: 215, sat: 16, primaryLight: '222 47% 14%', primaryDark: '210 40% 96%' },
  blue: { title: 'Blue', subtitle: 'Clear and focused', hue: 220, sat: 14, primaryLight: '221 83% 50%', primaryDark: '217 91% 66%' },
  violet: { title: 'Violet', subtitle: 'Creative and bold', hue: 262, sat: 12, primaryLight: '262 80% 52%', primaryDark: '262 90% 75%' },
  rose: { title: 'Rose', subtitle: 'Warm and friendly', hue: 345, sat: 10, primaryLight: '346 77% 46%', primaryDark: '346 90% 69%' },
  orange: { title: 'Orange', subtitle: 'Energetic', hue: 25, sat: 12, primaryLight: '21 90% 42%', primaryDark: '24 95% 60%' },
  amber: { title: 'Amber', subtitle: 'Sunny and soft', hue: 40, sat: 14, primaryLight: '36 95% 31%', primaryDark: '43 96% 58%' },
  green: { title: 'Green', subtitle: 'Fresh and natural', hue: 150, sat: 10, primaryLight: '142 72% 28%', primaryDark: '142 69% 52%' },
};

// Theme ids saved by earlier versions of the app.
const LEGACY_THEME_IDS: Record<string, ThemeId> = {
  noir: 'zinc',
  mono: 'zinc',
  graphite: 'zinc',
  nord: 'slate',
  ocean: 'blue',
  sky: 'blue',
  sage: 'green',
  forest: 'green',
  ember: 'amber',
  honey: 'amber',
  sunset: 'orange',
  plum: 'violet',
  baseline: 'violet',
  catppuccin: 'violet',
  midnight: 'zinc',
};

const parse = (value: string) => {
  const [h, s, l] = value.split(' ').map((part) => parseFloat(part));
  return { h, s, l };
};

const toRgb = (value: string): [number, number, number] => {
  const { h, s, l } = parse(value);
  const sat = s / 100;
  const light = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
};

const luminance = (value: string) => {
  const [r, g, b] = toRgb(value).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a: string, b: string) => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

const WHITE = '0 0% 100%';
const INK = '240 10% 6%';
const readableOn = (value: string) => (contrastRatio(value, WHITE) >= contrastRatio(value, INK) ? WHITE : INK);

const hsl = (h: number, s: number, l: number) => `${h} ${Math.round(s * 10) / 10}% ${l}%`;

export const buildTokens = (themeId: ThemeId, isDark: boolean, pureBlack: boolean): ThemeTokens => {
  const { hue, sat, primaryLight, primaryDark } = THEME_SPECS[themeId];
  const primary = isDark ? primaryDark : primaryLight;

  if (isDark) {
    const black = pureBlack;
    const background = black ? '0 0% 0%' : hsl(hue, sat, 5);
    const card = black ? '0 0% 6%' : hsl(hue, sat, 7.5);
    const raised = black ? '0 0% 11%' : hsl(hue, sat, 14);
    const accent = black ? '0 0% 14%' : hsl(hue, sat, 17);
    const foreground = hsl(hue, Math.min(sat, 10), 96);
    const border = black ? '0 0% 16%' : hsl(hue, sat, 17.5);
    const input = black ? '0 0% 20%' : hsl(hue, sat, 21);
    return {
      background,
      foreground,
      card,
      'card-foreground': foreground,
      popover: card,
      'popover-foreground': foreground,
      primary,
      'primary-foreground': readableOn(primary),
      secondary: raised,
      'secondary-foreground': foreground,
      muted: raised,
      'muted-foreground': hsl(hue, sat * 0.8, 67),
      accent,
      'accent-foreground': foreground,
      destructive: '0 72% 58%',
      'destructive-foreground': readableOn('0 72% 58%'),
      border,
      input,
      ring: primary,
    };
  }

  const foreground = hsl(hue, Math.min(sat * 1.6, 30), 6);
  return {
    background: hsl(hue, sat, 98.5),
    foreground,
    card: '0 0% 100%',
    'card-foreground': foreground,
    popover: '0 0% 100%',
    'popover-foreground': foreground,
    primary,
    'primary-foreground': readableOn(primary),
    secondary: hsl(hue, sat, 95.5),
    'secondary-foreground': foreground,
    muted: hsl(hue, sat, 95.5),
    'muted-foreground': hsl(hue, sat * 0.9, 41),
    accent: hsl(hue, sat, 93.5),
    'accent-foreground': foreground,
    destructive: '0 72% 47%',
    'destructive-foreground': readableOn('0 72% 47%'),
    border: hsl(hue, sat, 90),
    input: hsl(hue, sat, 87),
    ring: primary,
  };
};

// CSS-variable map for NativeWind's vars().
export const toCssVars = (tokens: ThemeTokens) =>
  Object.fromEntries(TOKEN_NAMES.map((name) => [`--${name}`, tokens[name]]));

// A colour string React Native understands, for the few places that cannot use a class name.
export const toColor = (token: string) => `hsl(${token})`;

export const normalizeThemePreferences = (
  value: Partial<ThemePreferences> | null | undefined
): ThemePreferences => {
  const rawId = value?.themeId as string | undefined;
  const themeId = THEME_IDS.includes(rawId as ThemeId)
    ? (rawId as ThemeId)
    : ((rawId && LEGACY_THEME_IDS[rawId]) || DEFAULT_THEME_PREFERENCES.themeId);
  const mode = value?.mode;

  return {
    themeId,
    mode: THEME_MODES.includes(mode as ThemeMode) ? (mode as ThemeMode) : DEFAULT_THEME_PREFERENCES.mode,
    pureBlack: value?.pureBlack === true,
  };
};

export const resolveThemeMode = (
  mode: ThemeMode,
  systemColorScheme: ColorSchemeName
): Exclude<ThemeMode, 'system'> => {
  if (mode === 'system') {
    return systemColorScheme === 'dark' ? 'dark' : 'light';
  }
  return mode;
};
