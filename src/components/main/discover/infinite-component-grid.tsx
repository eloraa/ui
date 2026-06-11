'use client';

import { useRef, useEffect } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchPublicComponentsList } from '@/api/public/components';
import { ComponentCard } from './component-card';
import { Spinner } from '@/components/ui/spinner';
import { Skeleton } from '@/components/ui/skeleton';

export const InfiniteComponentGrid = () => {
  const observerRef = useRef<HTMLDivElement>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, error } = useInfiniteQuery({
    queryKey: ['public-components'],
    queryFn: ({ pageParam }) => fetchPublicComponentsList({ page: pageParam, per_page: 20 }),
    getNextPageParam: lastPage => {
      if (lastPage.meta.current_page < lastPage.meta.last_page) {
        return lastPage.meta.current_page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });

  useEffect(() => {
    const el = observerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-2xl overflow-hidden border border-border">
            <Skeleton className="aspect-4/3 rounded-none" />
            <div className="p-3 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return <div className="flex items-center justify-center py-20 text-muted-foreground">{error instanceof Error ? error.message : 'Failed to load components'}</div>;
  }

  const pages = data?.pages ?? [];
  const allComponents = pages.flatMap(p => p.data);
  const total = pages[0]?.meta.total ?? 0;

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
        {allComponents.map(component => (
          <ComponentCard key={component.id} id={component.id} title={component.title} slug={component.slug} images={component.images} brand={component.brand} />
        ))}
      </div>

      <div ref={observerRef} className="flex items-center justify-center py-10">
        {isFetchingNextPage && <Spinner className="size-6" />}
      </div>
    </div>
  );
};
