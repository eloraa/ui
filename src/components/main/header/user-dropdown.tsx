import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { auth } from '@/lib/server/auth';
import { LogOutIcon, UserIcon } from 'lucide-react';
import { headers } from 'next/headers';
import Link from 'next/link';
import { Suspense } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Home02Icon, Settings03Icon } from '@hugeicons/core-free-icons';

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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="rounded-full size-9 cursor-pointer" size="icon-lg">
          <Avatar className="size-full">
            {session.user.image && <AvatarImage src={session.user.image} alt={session.user.name} />}
            <AvatarFallback>{session.user.name[0]}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent collisionPadding={10} className="p-0 bg-popover/85 backdrop-blur-2xl saturate-150 w-[240px] rounded-[24px] shadow-xl shadow-foreground/5">
        <div className="px-4 pt-3 pb-2">
          <div className="flex flex-col">
            <div className="min-w-0 truncate">{session.user.name}</div>
            <div className="min-w-0 truncate text-sm text-foreground/60">{session.user.username ?? session.user.email}</div>
          </div>
        </div>
        <DropdownMenuSeparator className="bg-foreground/5" />
        <div className="px-1.5">
          <DropdownMenuItem className="cursor-pointer h-9 rounded-[13.5px] dark:focus:bg-foreground/5" asChild>
            <Link href="/home">
              <div className="p-px">
                <HugeiconsIcon icon={Home02Icon} className="size-4.5! text-foreground/60" />
              </div>
              Home
            </Link>
          </DropdownMenuItem>
        </div>
        <DropdownMenuSeparator className="bg-foreground/5" />
        <div className="px-1.5">
          <DropdownMenuItem className="cursor-pointer h-9 rounded-[13.5px] dark:focus:bg-foreground/5" asChild>
            <Link href="/profile">
              <UserIcon className="size-5! text-foreground/60" strokeWidth={1.5} />
              Profile
            </Link>
          </DropdownMenuItem>
        </div>
        <div className="px-1.5">
          <DropdownMenuItem className="cursor-pointer h-9 rounded-[13.5px] dark:focus:bg-foreground/5" asChild>
            <Link href="/settings/account">
              <HugeiconsIcon icon={Settings03Icon} className="size-5! text-foreground/60" />
              Settings
            </Link>
          </DropdownMenuItem>
        </div>
        <DropdownMenuSeparator className="bg-foreground/5" />
        <div className="px-1.5 pb-1.5">
          <DropdownMenuItem className="cursor-pointer h-9 rounded-[13.5px] dark:focus:bg-foreground/5" asChild>
            <Link href="/signout">
              <LogOutIcon className="size-4.5! text-foreground/60" strokeWidth={1.5} />
              Sign Out
            </Link>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
