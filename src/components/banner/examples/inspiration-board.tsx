import { Button } from '@/components/ui/button';
import Image from 'next/image';

import familyIcon from './assets/family.png';
import coinbaseIcon from './assets/coinbase.png';
import { PlusIcon } from 'lucide-react';
import { Logo } from '@/components/ui/logo';

export const InspirationBoard = () => {
  return (
    <div className="bg-popover rounded-[17px] w-full max-w-60 h-52 text-left">
      <div className="flex h-full">
        <div className="w-15 h-full border-r border-r-foreground/5 flex justify-center py-3">
          <div className="space-y-2 flex flex-col items-center">
            <Button size="icon-lg" variant="ghost" className="border border-foreground/10">
              <figure>
                <Image src={familyIcon} alt="Family.co" className="size-full" />
              </figure>
              <span className="sr-only">Family</span>
            </Button>
            <Button size="icon-lg" variant="ghost" className="border border-foreground/10">
              <figure>
                <Image src={coinbaseIcon} alt="Coinbase" className="size-full" />
              </figure>
              <span className="sr-only">Coinbase</span>
            </Button>
            <Button size="icon-lg" variant="ghost">
              <PlusIcon className="size-4" />
              <span className="sr-only">Add</span>
            </Button>
          </div>
        </div>
        <div className="size-full flex items-center justify-center min-w-0">
          <div>
            <Logo className='size-10 text-muted-active'/>
          </div>
        </div>
      </div>
    </div>
  );
};
