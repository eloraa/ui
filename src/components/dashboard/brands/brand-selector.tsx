'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import { CheckIcon, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBrandsList } from '@/api/admin/brands';

interface BrandSelectorProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
}

export function BrandSelector({ value, onChange, disabled }: BrandSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useBrandsList({
    search: search.trim() || undefined,
    per_page: 50,
  });

  const brands = data?.data || [];
  const selectedBrand = brands.find(b => b.id === value);

  const handleSelect = (brandId: number) => {
    onChange(value === brandId ? null : brandId);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary" role="combobox" aria-expanded={open} className="justify-between w-full h-10 px-3 rounded-md" disabled={disabled || isLoading}>
          <span className="flex gap-1 items-center truncate">
            {isLoading ? (
              <div className="flex gap-2 items-center">
                <Spinner className="w-4 h-4" />
                {search.trim() ? 'Searching...' : 'Loading...'}
              </div>
            ) : selectedBrand ? (
              selectedBrand.name
            ) : (
              'Select brand (optional)'
            )}
          </span>
          <ChevronsUpDown className="ml-2 w-4 h-4 opacity-50 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-full bg-transparent border-0 rounded-[18px]" align="start">
        <Command className="rounded-[18px]">
          <CommandInput placeholder="Search brands..." value={search} onValueChange={setSearch} />
          <CommandEmpty>
            {isLoading ? (
              <div className="flex items-center justify-center py-2">
                <Spinner className="h-4 w-4 mr-2" />
                {search.trim() ? 'Searching...' : 'Loading...'}
              </div>
            ) : search.trim() ? (
              `No brands found for "${search.trim()}"`
            ) : (
              'No brands found.'
            )}
          </CommandEmpty>
          <CommandGroup className="overflow-auto max-h-60">
            {brands.map(brand => (
              <CommandItem key={brand.id} value={brand.name} onSelect={() => handleSelect(brand.id)}>
                <span className="flex-1">{brand.name}</span>
                <span className="flex items-center justify-center">
                  <div
                    className={cn(
                      'flex h-4 w-4 items-center justify-center rounded-sm border border-primary',
                      value === brand.id ? 'bg-primary text-primary-foreground' : 'opacity-50 [&_svg]:invisible'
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
  );
}
