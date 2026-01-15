import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export const BrandList = () => {
  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <div className="py-2 space-y-1 px-1.5">
        <Button size="lg" className="h-auto py-2 w-full justify-start text-start" variant="ghost">
          <div className="flex items-center gap-3">
            <div className="aspect-square bg-muted size-12 rounded-[14px] min-w-12"></div>
            <div className="min-w-0">
              <div className="truncate">Brand name</div>
              <div>
                <div className="flex items-center overflow-hidden text-xs md:text-sm text-muted-foreground gap-2">
                  <div className="min-w-0 truncate">Web3, Crypto</div>
                  <Popover>
                    <PopoverTrigger asChild>
                      <div className="hover:underline cursor-pointer">2+ more</div>
                    </PopoverTrigger>
                    <PopoverContent className="rounded-[10px] max-w-[520px] overflow-x-auto w-auto">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Web3</Badge>
                        <Badge variant="secondary">Crypto</Badge>
                        <Badge variant="secondary">Payment</Badge>
                        <Badge variant="secondary">NFT</Badge>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>
          </div>
        </Button>
      </div>
    </div>
  );
};
