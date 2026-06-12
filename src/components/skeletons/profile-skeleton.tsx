import { Skeleton } from '../ui/skeleton';

export const ProfileSkeleton = () => {
  return (
    <main>
      <div className="py-14 container">
        <div>
          <div>
            <Skeleton className="size-24 md:size-26 rounded-full [corner-shape:squircle] bg-muted overflow-hidden" />
            <Skeleton className="h-9 w-46 mt-6" />

            <Skeleton className="mt-2 text-foreground/80 font-medium h-6 w-36" />
          </div>

          <div className="mt-6">
            <Skeleton className="h-11 rounded-full w-24" />
          </div>
        </div>

        <div className="py-16">
          <div className="space-y-6">
            <Skeleton className="h-7 w-24" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col overflow-hidden">
                  <Skeleton className="aspect-square rounded-2xl" />
                  <div className="p-3">
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
