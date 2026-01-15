import { SectionHeader } from '@/components/ui/section-header';
import { TextCursorInputIcon } from 'lucide-react';
import { AddKeyword } from './add-keyword';
import { KeywordList } from './keyword-list';

export const Keywords = () => {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-3 py-3 border-b border-foreground/5">
        <div className="flex items-center gap-3 justify-between">
          <SectionHeader icon={<TextCursorInputIcon className="size-5 text-foreground/80" />}>Keywords</SectionHeader>
          <AddKeyword />
        </div>
      </div>
      <KeywordList />
    </div>
  );
};
