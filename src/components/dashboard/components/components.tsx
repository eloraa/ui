import { SectionHeader } from '@/components/ui/section-header';
import { TextCursorInputIcon } from 'lucide-react';
import { ComponentList } from './component-list';
import { AddComponent } from './add-component';

export const Components = () => {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-3 py-3 border-b border-foreground/5">
        <div className="flex items-center gap-3 justify-between">
          <SectionHeader icon={<TextCursorInputIcon className="size-5 text-foreground/80" />}>Components</SectionHeader>
          <AddComponent />
        </div>
      </div>
      <ComponentList />
    </div>
  );
};
