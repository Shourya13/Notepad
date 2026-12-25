import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// The app's font families are one class per weight (see tailwind.config.js), so tailwind-merge
// must treat them as a single group or two weights could end up on the same element.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-family': [{ font: ['sans-medium', 'sans-semibold', 'sans-bold'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
