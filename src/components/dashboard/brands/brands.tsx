import { SectionHeader } from '@/components/ui/section-header';
import { TextCursorInputIcon } from 'lucide-react';
import { BrandList } from './brand-list';
import { AddBrand } from './add-brand';

export const Brands = () => {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-3 py-3 border-b border-foreground/5">
        <div className="flex items-center gap-3 justify-between">
          <SectionHeader icon={<TextCursorInputIcon className="size-5 text-foreground/80" />}>Brands</SectionHeader>
          <AddBrand />
        </div>
      </div>
      <BrandList />
    </div>
  );
};
