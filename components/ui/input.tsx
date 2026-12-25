import * as React from 'react';
import { TextInput } from 'react-native';

import { useAppTheme } from '@/hooks/use-app-theme';
import { cn } from '@/lib/utils';

type InputProps = React.ComponentProps<typeof TextInput>;

const Input = React.forwardRef<TextInput, InputProps>(({ className, multiline, ...props }, ref) => {
  const { colors } = useAppTheme();
  return (
    <TextInput
      ref={ref}
      className={cn(
        'rounded-xl border border-input bg-card px-4 font-sans text-base text-foreground',
        multiline ? 'min-h-36 py-3' : 'h-12',
        props.editable === false && 'opacity-50',
        className
      )}
      multiline={multiline}
      placeholderTextColor={colors.mutedForeground}
      selectionColor={colors.primary}
      textAlignVertical={multiline ? 'top' : 'center'}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
