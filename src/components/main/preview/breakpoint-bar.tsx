'use client';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { CornersOutIcon, DeviceMobileSpeakerIcon, DeviceTabletSpeakerIcon, MonitorIcon } from '@phosphor-icons/react/dist/ssr';
import { Info } from 'lucide-react';
import { LibraryButton } from '@/components/main/discover/library-button';

export type Breakpoint = 'responsive' | 'desktop' | 'tablet' | 'mobile';

export interface BreakpointOption {
  key: Breakpoint;
  label: string;
  width: number | null;
  icon: typeof MonitorIcon;
}

export const breakpoints: BreakpointOption[] = [
  { key: 'responsive', label: 'Responsive', width: null, icon: CornersOutIcon },
  { key: 'desktop', label: 'Desktop', width: 1280, icon: MonitorIcon },
  { key: 'tablet', label: 'Tablet', width: 768, icon: DeviceTabletSpeakerIcon },
  { key: 'mobile', label: 'Mobile', width: 375, icon: DeviceMobileSpeakerIcon },
];

interface BreakpointBarProps {
  active: Breakpoint;
  onChange: (bp: Breakpoint) => void;
  infoOpen: boolean;
  onInfoToggle: () => void;
  slug?: string;
}

export const BreakpointBar = ({ active, onChange, infoOpen, onInfoToggle, slug }: BreakpointBarProps) => {
  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-0.5 bg-[#ededed]/72 dark:bg-popover/72 backdrop-blur-xl rounded-full px-1.5 h-14">
      <div className="flex items-center gap-0.5 pr-2 border-r border-border">
        {breakpoints.map(bp => {
          const Icon = bp.icon;
          const isActive = active === bp.key;
          return (
            <Tooltip key={bp.key}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className={cn('rounded-full size-12 shadow-none', isActive && 'bg-card dark:bg-foreground/5 hover:bg-card dark:hover:bg-foreground/5')}
                  key={bp.key}
                  onClick={() => onChange(bp.key)}
                >
                  <Icon className="size-4" weight="bold" />
                  <span className="sr-only">{bp.label}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>{bp.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      {slug && <LibraryButton slug={slug} />}

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={onInfoToggle}
            variant="ghost"
            size="icon-lg"
            className={cn('rounded-full size-12 shadow-none', infoOpen && 'bg-card dark:bg-foreground/5 hover:bg-card dark:hover:bg-foreground/5')}
          >
            <Info className="size-3.5" />
            <span className="sr-only">Info</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Info</TooltipContent>
      </Tooltip>
    </div>
  );
};
