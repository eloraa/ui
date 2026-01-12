import { UserDropdown } from '@/components/main/header/user-dropdown';
import { Logo } from '@/components/ui/logo';
import Link from 'next/link';
import { Nav } from './nav';

export const Sidebar = () => {
  return (
    <div className="h-full w-13 min-w-13 flex flex-col py-4">
      <div>
        <Link href="/discover" className="flex items-center justify-center transition-colors hover:text-accent">
          <Logo className="size-6" />
          <span className="sr-only">UI</span>
        </Link>
      </div>
      <div className="py-6 space-y-1 flex flex-col items-center">
        <Nav />
      </div>

      <div className="mt-auto flex items-center justify-center">
        <UserDropdown />
      </div>
    </div>
  );
};
