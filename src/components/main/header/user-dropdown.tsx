import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import Link from 'next/link';
import { Suspense } from 'react';

export const UserDropdown = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <Suspense
        fallback={
          <Button variant="ghost" size="icon-lg" className="size-9" disabled>
            <Spinner className="size-4.5" />
          </Button>
        }
      >
        <Button size="lg" className="rounded-full text-sm h-9 px-3" asChild>
          <Link href="/signin">Sign in</Link>
        </Button>
      </Suspense>
    );
  }

  return null;
};
