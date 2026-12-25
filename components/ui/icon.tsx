import Feather from '@expo/vector-icons/Feather';
import { cssInterop } from 'nativewind';
import * as React from 'react';

import { cn } from '@/lib/utils';

// Feather is the icon set Lucide (the Reusables default) was forked from, and it needs no native module.
type FeatherProps = React.ComponentProps<typeof Feather> & { className?: string };
const StyledFeather = Feather as unknown as React.ComponentType<FeatherProps>;

cssInterop(Feather, { className: { target: 'style', nativeStyleToProp: { color: true } } });

export type IconName = React.ComponentProps<typeof Feather>['name'];

type Props = {
  name: IconName;
  size?: number;
  className?: string;
};

export function Icon({ name, size = 20, className }: Props) {
  return <StyledFeather name={name} size={size} className={cn('text-foreground', className)} />;
}
