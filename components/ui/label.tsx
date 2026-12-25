import * as React from 'react';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

function Label({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn('font-sans-medium text-sm', className)} {...props} />;
}

export { Label };
