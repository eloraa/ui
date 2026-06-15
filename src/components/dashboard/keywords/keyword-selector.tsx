'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import { CheckIcon, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useKeywordsList } from '@/api/admin/keywords';

interface KeywordSelectorProps {
  value: number[];
  onChange: (value: number[]) => void;
  disabled?: boolean;
}

export function KeywordSelector({ value, onChange, disabled }: KeywordSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useKeywordsList({
    search: search.trim() || undefined,
    per_page: 50,
  });

  const keywords = data?.data || [];
  const selectedKeywords = keywords.filter(k => value.includes(k.id));

  const handleSelect = (keywordId: number) => {
    if (value.includes(keywordId)) {
      onChange(value.filter(id => id !== keywordId));
    } else {
      onChange([...value, keywordId]);
    }
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="secondary" role="combobox" aria-expanded={open} className="justify-between w-full h-10 px-3 rounded-md" disabled={disabled || isLoading}>
            <span className="flex gap-1 items-center truncate">
              {isLoading ? (
                <div className="flex gap-2 items-center">
                  <Spinner className="w-4 h-4" />
                  {search.trim() ? 'Searching...' : 'Loading...'}
                </div>
              ) : selectedKeywords.length > 0 ? (
                selectedKeywords.length === 1 ? (
                  selectedKeywords[0].value
                ) : (
                  `${selectedKeywords[0].value} +${selectedKeywords.length - 1} more`
                )
              ) : (
                'Select keywords'
              )}
            </span>
            <ChevronsUpDown className="ml-2 w-4 h-4 opacity-50 shrink-0" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-full bg-transparent border-0 rounded-[18px]" align="start">
          <Command className="rounded-[18px]">
            <CommandInput placeholder="Search keywords..." value={search} onValueChange={setSearch} />
            <CommandEmpty>
              {isLoading ? (
                <div className="flex items-center justify-center py-2">
                  <Spinner className="h-4 w-4 mr-2" />
                  {search.trim() ? 'Searching...' : 'Loading...'}
                </div>
              ) : search.trim() ? (
                `No keywords found for "${search.trim()}"`
              ) : (
                'No keywords found.'
              )}
            </CommandEmpty>
            <CommandGroup className="overflow-auto max-h-60">
              {keywords.map(keyword => (
                <CommandItem key={keyword.id} value={keyword.value} onSelect={() => handleSelect(keyword.id)}>
                  <span className="flex-1">{keyword.value}</span>
                  <span className="flex items-center justify-center">
                    <div
                      className={cn(
                        'flex h-4 w-4 items-center justify-center rounded-sm border border-primary',
                        value.includes(keyword.id) ? 'bg-primary text-primary-foreground' : 'opacity-50 [&_svg]:invisible'
                      )}
                    >
                      <CheckIcon className="h-4 w-4" />
                    </div>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
