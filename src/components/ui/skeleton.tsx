import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        'relative overflow-hidden rounded-md bg-muted',
        'before:absolute before:inset-0',
        'before:animate-[shimmer_2s_infinite]',
        'before:bg-linear-to-r before:from-transparent before:via-popover/60 before:to-transparent',
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
