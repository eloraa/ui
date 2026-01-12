'use client';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { NavigationLink, navigationLinks } from '@/constant/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export const NavLink = ({ link }: { link: NavigationLink }) => {
  const pathname = usePathname();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" key={link.href} size="icon-lg" className={cn('size-9 hover:bg-foreground/10', pathname === link.href && 'bg-foreground/10')} asChild>
          <Link href={link.href}>
            <link.icon className="size-5 [&>path]:stroke-2!" />
            <span className="sr-only">{link.label}</span>
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={4} side="right">
        {link.label}
      </TooltipContent>
    </Tooltip>
  );
};

export const Nav = () => {
  return (
    <TooltipProvider>
      {navigationLinks.map(link => (
        <NavLink key={link.href} link={link} />
      ))}
    </TooltipProvider>
  );
};
