'use client';
import { ChevronDownIcon, MonitorIcon, MoonIcon, PaintbrushVerticalIcon, SunIcon, UserIcon } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from './dropdown-menu';
import { useState } from 'react';

export function ThemePicker() {
  const [selectedTheme, setSelectedTheme] = useState('system');
  return (
    <div className="h-svh flex items-center justify-center px-4">
      <div className="w-full mx-auto max-w-sm space-y-2 py-2 px-4 border rounded-2xl">
        <div className="flex h-10 items-center">
          <div className="flex w-3/5 items-center gap-1">
            <UserIcon className="w-4" />
            <h2>Username</h2>
          </div>

          <div className="w-2/5 min-w-0">MagicalAurora</div>
        </div>
        <div className="flex h-10 items-center">
          <div className="flex w-3/5 items-center gap-1">
            <PaintbrushVerticalIcon className="w-4" />
            <h2>Theme</h2>
          </div>

          <div className="w-2/5 min-w-0">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex w-full items-center gap-1 text-start">
                {selectedTheme[0].toUpperCase() + selectedTheme.slice(1)}
                <ChevronDownIcon className="w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="max-w-52 w-52">
                <DropdownMenuRadioGroup value={selectedTheme} onValueChange={setSelectedTheme}>
                  <DropdownMenuRadioItem value="system">
                    <div className="flex items-center gap-2">
                      <MonitorIcon className="w-5" />
                      System
                    </div>
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="light">
                    <div className="flex items-center gap-2">
                      <SunIcon className="w-5" />
                      Light
                    </div>
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="dark" className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <MoonIcon className="mr-0.5 w-[18px]" />
                      Dark
                    </div>
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}
