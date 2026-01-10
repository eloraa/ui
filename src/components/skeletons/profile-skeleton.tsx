import { Skeleton } from '../ui/skeleton';
import { CollectionSkeleton } from './collection-skeleton';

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
          <div className="flex items-center justify-center">
            <div className="text-center space-y-6 w-full">
              <div className="w-full">
                <div className="w-full grid md:grid-cols-4 gap-4">
                  <div>
                    <CollectionSkeleton />
                  </div>
                  <div className="max-md:hidden">
                    <CollectionSkeleton />
                  </div>
                  <div className="max-md:hidden">
                    <CollectionSkeleton />
                  </div>
                  <div className="max-md:hidden">
                    <CollectionSkeleton />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
