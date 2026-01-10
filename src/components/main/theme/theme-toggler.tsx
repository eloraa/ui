'use client';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Theme, useTheme } from '@/store/theme';
import { SunIcon } from '@phosphor-icons/react';
import { ContrastIcon, EclipseIcon } from 'lucide-react';

export const ThemeToggler = () => {
  const { theme, selectedTheme, setTheme, initialized } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="rounded-full cursor-pointer size-9">
          {theme === 'light' && <SunIcon className="size-4.5" />}
          {theme === 'dark' && <EclipseIcon className="size-4.5" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="rounded-[20px] bg-popover/85 backdrop-blur-2xl saturate-150 p-1.5 w-[150px]">
        <DropdownMenuRadioGroup value={selectedTheme} onValueChange={val => setTheme(val as Theme)}>
          <DropdownMenuRadioItem className="rounded-[13.5px] h-9" value="light" disabled={!initialized}>
            <SunIcon /> Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem className="rounded-[13.5px] h-9" value="dark" disabled={!initialized}>
            <EclipseIcon /> Dark
          </DropdownMenuRadioItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioItem className="rounded-[13.5px] h-9" value="system" disabled={!initialized}>
            <ContrastIcon /> System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
