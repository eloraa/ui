import { Logo } from '@/components/ui/logo';
import Link from 'next/link';
import { ThemeToggler } from '../theme/theme-toggler';
import { UserDropdown } from './user-dropdown';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export const Header = () => {
  return (
    <header className="sticky top-0 z-40 bg-background/75 hover:bg-background/95 backdrop-blur">
      <div className="container h-13 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/discover" className="flex items-center justify-center transition-colors hover:text-accent">
            <Logo className="size-6" />
            <span className="sr-only">UI</span>
          </Link>
          {/* <ul className="flex items-center gap-4">
            <li>
              <Link href="/discover/components">Components</Link>
            </li>
          </ul> */}
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggler />

          {/* <Button variant="secondary" size="lg" className="rounded-full text-sm h-9 px-3" asChild>
            <Link href="/library/components">Library</Link>
          </Button> */}

          <Suspense
            fallback={
              <Button variant="ghost" size="icon-lg" className="size-9" disabled>
                <Spinner className="size-4.5" />
              </Button>
            }
          >
            <UserDropdown />
          </Suspense>
        </div>
      </div>
    </header>
  );
};
