import { StickerCanvas } from '@/components/homepage/footer/canvas';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { Link } from '@/lib/router-events';

export default function NotFound() {
  return (
    <footer className="bg-background h-svh relative text-foreground">
      <div className="container h-full max-w-[1440px]">
        <div className="flex items-center justify-center h-full">
          <div>
            <div className="flex items-center justify-center text-7xl font-bold gap-4">
              <div>4</div>
              <div className="relative">
                <Logo className="text-white size-24 absolute inset-0 z-1 scale-120" />
                <Logo className="text-accent size-24 z-2 relative" />
              </div>
              <div>4</div>
              <span className="sr-only">404</span>
            </div>

            <div className="mt-6 flex justify-center">
              <Button size="lg" className="text-base px-4 rounded-full h-11 active:scale-95" asChild>
                <Link href="/">Go home</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-6 flex items-center justify-center z-10 light text-foreground">
        <div className="rounded-full backdrop-blur text-sm  dark:bg-background/75 bg-white/75">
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
}
