'use client';

import dynamic from 'next/dynamic';
import { Logo } from '../ui/logo';
import { Button } from '../ui/button';
import { Link } from '@/lib/router-events';

const StickerCanvas = dynamic(() => import('./canvas').then(mod => ({ default: mod.StickerCanvas })), {
  ssr: false,
});

export const Footer = () => {
  return (
    <footer className="bg-white dark:bg-background light h-120 relative text-foreground" style={{ colorScheme: 'light' }}>
      <div className="container h-full max-w-[1440px]">
        <div className="flex items-center justify-center h-full">
          <div>
            <div className="flex items-center justify-center">
              <div className="relative">
                <Logo className="text-background size-24 absolute inset-0 z-1 scale-120" />
                <Logo className="text-accent size-24 z-2 relative" />
              </div>
            </div>

            <div className="mt-6">
              <Button size="lg" className="text-base px-4 rounded-full h-11 active:scale-95" asChild>
                <Link href="/signin">Get started now</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-6 flex items-center justify-center z-10">
        <div className="rounded-full bg-background/75 backdrop-blur text-sm">
          <ul className="flex items-center justify-center gap-4">
            <li className="px-4 py-3 border-r border-foreground/5">
              <Link href="/directory" className="text-foreground transition-colors hover:text-accent">
                Directory
              </Link>
            </li>
            <li className="pr-4 py-3 pl-0 ">
              <p>
                &copy;Developed by{' '}
                <a href="https://github.com/eloraa" className="text-accent transition-colors hover:text-foreground">
                  Elora
                </a>
              </p>
            </li>
          </ul>
        </div>
      </div>
      <div className="absolute inset-0 pointer-events-none">
        <StickerCanvas />
      </div>
    </footer>
  );
};
