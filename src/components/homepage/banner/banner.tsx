import { Link } from '@/lib/router-events';
import { Button } from '../../ui/button';
import { HeadingText } from '../../ui/heading-text';

export const Banner = () => {
  return (
    <div className="flex h-140 max-h-svh md:min-h-[calc(100svh-15rem)] relative">
      <div className="container max-w-[1440px] flex items-center justify-center">
        <div>
          <div className="max-md:px-4">
            <HeadingText className="w-full max-w-xl max-md:h-32" />
            <span className="sr-only">Inspiration for UI Interfaces</span>
          </div>
          <p className="max-w-xl text-center mx-auto">Discover UI ideas, micro-interactions, and components drawn from real products</p>

          <div className="flex items-center justify-center gap-4 pt-12">
            <Button size="lg" className="text-base px-4 rounded-full h-11 active:scale-95" asChild>
              <Link href="/discover/components">Get started for free</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
