import { LibraryPageClient } from '@/components/main/library/library-page-client';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const LibraryPage = () => {
  return (
    <main>
      <div className="py-14 container">
        <h1 className="font-semibold text-2xl md:text-[38px] tracking-[-.01em] mb-8">Library</h1>
        <Suspense
          fallback={
            <div className="grid sm:grid-cols-4 md:grid-cols-5 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col overflow-hidden">
                  <Skeleton className="aspect-square rounded-2xl" />
                  <div className="p-3">
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          }
        >
          <LibraryPageClient />
        </Suspense>
      </div>
    </main>
  );
};

export default LibraryPage;
