'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverAnchor } from '@/components/ui/popover';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Spinner } from '@/components/ui/spinner';
import { CopyIcon, PencilIcon, TrashIcon } from '@phosphor-icons/react/dist/ssr';
import { toast } from 'sonner';
import { useInfiniteKeywordsList, useUpdateKeyword, useDeleteKeyword, type Keyword } from '@/api/admin/keywords';
import { Skeleton } from '@/components/ui/skeleton';

const editFormSchema = z.object({
  value: z.string().min(1, 'Keyword is required').max(255, 'Keyword is too long'),
});

type EditFormValues = z.infer<typeof editFormSchema>;

type PopoverType = 'edit' | 'delete' | null;

const KeywordItem = ({ keyword }: { keyword: Keyword }) => {
  const [openPopover, setOpenPopover] = useState<PopoverType>(null);
  const { mutate: updateKeyword, isPending: isUpdating } = useUpdateKeyword();
  const { mutate: deleteKeyword, isPending: isDeleting } = useDeleteKeyword();

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editFormSchema),
    defaultValues: { value: keyword.value },
  });

  const handleCopyId = () => {
    navigator.clipboard.writeText(String(keyword.id));
    toast.success('ID copied to clipboard');
  };

  const handleEdit = () => {
    form.reset({ value: keyword.value });
    requestAnimationFrame(() => setOpenPopover('edit'));
  };

  const handleDeleteClick = () => {
    requestAnimationFrame(() => setOpenPopover('delete'));
  };

  const handleDeleteConfirm = () => {
    deleteKeyword(keyword.id, {
      onSuccess: () => {
        toast.success('Keyword deleted');
        setOpenPopover(null);
      },
    });
  };

  const onSubmit = (data: EditFormValues) => {
    const newValue = data.value.trim();

    // Skip if value unchanged
    if (newValue === keyword.value) {
      setOpenPopover(null);
      return;
    }

    updateKeyword(
      { id: keyword.id, payload: { value: newValue } },
      {
        onSuccess: () => {
          toast.success('Keyword updated');
          setOpenPopover(null);
        },
      }
    );
  };

  return (
    <Popover open={openPopover !== null}>
      <div className="relative">
        <DropdownMenu>
          <PopoverAnchor asChild>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="lg" className="w-full justify-between" disabled={isDeleting}>
                <div>{keyword.value}</div>
                <div className="text-muted-foreground">{keyword.id}</div>
              </Button>
            </DropdownMenuTrigger>
          </PopoverAnchor>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={handleCopyId}>
              <CopyIcon /> Copy ID
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleEdit}>
              <PencilIcon /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" variant="destructive" onSelect={handleDeleteClick}>
              <TrashIcon /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <PopoverContent className="w-[240px] rounded-[24px]" align="start" collisionPadding={8} onPointerDownOutside={() => setOpenPopover(null)}>
          {openPopover === 'edit' && (
            <>
              <div>Edit keyword</div>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-3">
                  <FormField
                    control={form.control}
                    name="value"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input placeholder="Enter keyword" disabled={isUpdating} autoFocus {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button size="lg" type="submit" disabled={isUpdating} className="rounded-full h-9">
                    {isUpdating ? <Spinner className="size-4" /> : 'Save'}
                  </Button>
                </form>
              </Form>
            </>
          )}

          {openPopover === 'delete' && (
            <div className="flex flex-col gap-3">
              <div className="text-base">Delete this keyword?</div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 rounded-full h-9" onClick={() => setOpenPopover(null)} disabled={isDeleting}>
                  Cancel
                </Button>
                <Button variant="destructive" className="flex-1 rounded-full h-9" onClick={handleDeleteConfirm} disabled={isDeleting}>
                  {isDeleting ? <Spinner className="size-4" /> : 'Delete'}
                </Button>
              </div>
            </div>
          )}
        </PopoverContent>
      </div>
    </Popover>
  );
};

export const KeywordList = () => {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError } = useInfiniteKeywordsList();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const keywords = data?.pages.flatMap(page => page.data) ?? [];

  if (isLoading) {
    return (
      <div className="h-full w-full">
        <div className="py-2 space-y-1 px-3 w-full">
          <Skeleton className="w-full h-7" />
          <Skeleton className="w-full h-7" />
          <Skeleton className="w-full h-7" />
          <Skeleton className="w-full h-7" />
        </div>
      </div>
    );
  }

  if (isError) {
    return <div className="h-full w-full flex items-center justify-center">Failed to load keywords</div>;
  }

  if (keywords.length === 0) {
    return <div className="h-full w-full flex items-center justify-center">No keyword found</div>;
  }

  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <div className="py-2 space-y-1 px-1.5">
        {keywords.map(keyword => (
          <KeywordItem key={keyword.id} keyword={keyword} />
        ))}
        <div ref={loadMoreRef} className="flex justify-center py-4">
          {isFetchingNextPage && <Spinner className="size-5" />}
        </div>
      </div>
    </div>
  );
};
