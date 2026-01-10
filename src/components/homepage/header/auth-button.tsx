import { UserDropdown } from '@/components/main/header/user-dropdown';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import Link from 'next/link';

export const AuthButton = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    return (
      <div className="flex items-center gap-3">
        <Button size="lg" className="rounded-full text-sm h-9 px-3" asChild>
          <Link href="/discover/components">Discover</Link>
        </Button>
        <UserDropdown />
      </div>
    );
  }
  return (
    <Button size="lg" variant="outline" className="bg-transparent dark:bg-transparent rounded-full text-sm h-9 px-3" asChild>
      <Link href="/signin">Sign in</Link>
    </Button>
  );
};
