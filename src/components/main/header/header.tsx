import { Logo } from '@/components/ui/logo';
import Link from 'next/link';
import { ThemeToggler } from '../theme/theme-toggler';

export const Header = () => {
  return (
    <header className="sticky top-0 z-40 bg-background/75 hover:bg-background/95 backdrop-blur">
      <div className="container h-12 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/discover" className="flex items-center justify-center transition-colors hover:text-accent">
            <Logo className="size-6" />
            <span className="sr-only">UI</span>
          </Link>
          <ul className="flex items-center gap-4 text-sm">
            <li>
              <Link href="/discover/screens">Screens</Link>
            </li>
            <li>
              <Link href="/discover/components">Components</Link>
            </li>
          </ul>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggler />
        </div>
      </div>
    </header>
  );
};
