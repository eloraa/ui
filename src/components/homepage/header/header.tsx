import { Link } from '@/lib/router-events';
import { Logo } from '../../ui/logo';
import { Button } from '../../ui/button';

export const Header = () => {
  return (
    <header className="sticky top-0 z-40 bg-background/75 hover:bg-background/95 backdrop-blur">
      <div className="container max-w-[1440px] h-13 flex items-center justify-between">
        <Link href="/" className="flex items-center justify-center transition-colors hover:text-accent">
          <Logo className="size-6" />
          <span className="sr-only">UI</span>
        </Link>

        <Button size="lg" variant="outline" className="bg-transparent dark:bg-transparent rounded-full text-sm h-9 px-3" asChild>
          <Link href="/signin">Sign in</Link>
        </Button>
      </div>
    </header>
  );
};
