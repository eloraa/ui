import { Link } from '@/lib/router-events';
import { Logo } from '../../ui/logo';
import { AuthButton } from './auth-button';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export const Header = () => {
  return (
    <header className="sticky top-0 z-40 bg-background/75 hover:bg-background/95 backdrop-blur">
      <div className="container max-w-[1440px] h-13 flex items-center justify-between">
        <Link href="/" className="flex items-center justify-center transition-colors hover:text-accent">
          <Logo className="size-6" />
          <span className="sr-only">UI</span>
        </Link>

        <Suspense
          fallback={
            <Button variant="ghost" size="icon-lg" className="size-9" disabled>
              <Spinner className="size-4.5" />
            </Button>
          }
        >
          <AuthButton />
        </Suspense>
      </div>
    </header>
  );
};
