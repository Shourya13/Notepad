import * as CheckboxPrimitive from '@rn-primitives/checkbox';
import * as React from 'react';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

function Checkbox({ className, ...props }: CheckboxPrimitive.RootProps) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        'h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-muted-foreground',
        props.checked && 'border-primary bg-primary',
        props.disabled && 'opacity-50',
        className
      )}
      {...props}>
      <CheckboxPrimitive.Indicator className="items-center justify-center">
        <Icon name="check" size={15} className="text-primary-foreground" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
