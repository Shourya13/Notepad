import type { IconName } from '@/components/ui/icon';

import { ActionKind } from './types';

type ActionMeta = {
  label: string;
  icon: IconName;
  defaultMin: number;
};

export const ACTION_CONFIG: Record<ActionKind, ActionMeta> = {
  saute: { label: 'Sauté', icon: 'zap', defaultMin: 5 },
  fry: { label: 'Fry', icon: 'sun', defaultMin: 8 },
  boil: { label: 'Boil', icon: 'droplet', defaultMin: 10 },
  bake: { label: 'Bake', icon: 'box', defaultMin: 30 },
  simmer: { label: 'Simmer', icon: 'thermometer', defaultMin: 20 },
  roast: { label: 'Roast', icon: 'layers', defaultMin: 25 },
  mix: { label: 'Mix', icon: 'shuffle', defaultMin: 2 },
  chop: { label: 'Chop', icon: 'scissors', defaultMin: 3 },
  rest: { label: 'Rest', icon: 'pause-circle', defaultMin: 10 },
  marinate: { label: 'Marinate', icon: 'clock', defaultMin: 30 },
  serve: { label: 'Serve', icon: 'check-circle', defaultMin: 0 },
};

export const ACTION_ORDER: ActionKind[] = [
  'chop',
  'mix',
  'saute',
  'fry',
  'boil',
  'simmer',
  'bake',
  'roast',
  'marinate',
  'rest',
  'serve',
];
