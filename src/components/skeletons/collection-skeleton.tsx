import { Skeleton } from '../ui/skeleton';

export const CollectionSkeleton = () => {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-3/2 bg-muted rounded-[24px]" />
      <div className="flex items-center gap-3">
        <Skeleton className="aspect-square bg-muted size-11 min-w-11 rounded-[14px]" />
        <Skeleton className="h-8 w-full bg-muted rounded-[10px] min-w-0" />
      </div>
    </div>
  );
};
