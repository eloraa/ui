'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { BookmarkSimpleIcon } from '@phosphor-icons/react';
import { useSession } from '@/lib/client/auth/auth';
import { checkLibraryStatus, addToLibrary, removeFromLibrary } from '@/api/library/components';
import { useRouter } from 'next/navigation';

interface LibraryButtonProps {
  slug: string;
}

export const LibraryButton = ({ slug }: LibraryButtonProps) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    checkLibraryStatus(slug).then(setSaved).catch(() => {}).finally(() => setLoading(false));
  }, [slug, session]);

  const handleToggle = useCallback(async () => {
    if (!session) {
      router.push('/signin');
      return;
    }
    setToggling(true);
    try {
      if (saved) {
        await removeFromLibrary(slug);
        setSaved(false);
      } else {
        await addToLibrary(slug);
        setSaved(true);
      }
    } catch {
    } finally {
      setToggling(false);
    }
  }, [slug, saved, session, router]);

  if (loading) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          onClick={handleToggle}
          variant="ghost"
          size="icon-lg"
          disabled={toggling}
          className={cn('rounded-full size-12 shadow-none', saved && 'bg-card dark:bg-foreground/5 hover:bg-card dark:hover:bg-foreground/5')}
        >
          <BookmarkSimpleIcon className="size-4" weight={saved ? 'fill' : 'regular'} />
          <span className="sr-only">{saved ? 'Remove from library' : 'Add to library'}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{saved ? 'Remove from library' : 'Add to library'}</TooltipContent>
    </Tooltip>
  );
};
