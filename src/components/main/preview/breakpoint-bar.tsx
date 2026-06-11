'use client';

import { Monitor, Smartphone, Tablet, Maximize2, Info } from 'lucide-react';

export type Breakpoint = 'responsive' | 'desktop' | 'tablet' | 'mobile';

export interface BreakpointOption {
  key: Breakpoint;
  label: string;
  width: number | null;
  icon: typeof Monitor;
}

export const breakpoints: BreakpointOption[] = [
  { key: 'responsive', label: 'Responsive', width: null, icon: Maximize2 },
  { key: 'desktop', label: 'Desktop', width: 1280, icon: Monitor },
  { key: 'tablet', label: 'Tablet', width: 768, icon: Tablet },
  { key: 'mobile', label: 'Mobile', width: 375, icon: Smartphone },
];

interface BreakpointBarProps {
  active: Breakpoint;
  onChange: (bp: Breakpoint) => void;
  infoOpen: boolean;
  onInfoToggle: () => void;
}

export const BreakpointBar = ({ active, onChange, infoOpen, onInfoToggle }: BreakpointBarProps) => {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-0.5 bg-background border border-border rounded-xl px-2 py-1.5 shadow-lg">
      <div className="flex items-center gap-0.5 pr-2 border-r border-border">
        {breakpoints.map(bp => {
          const Icon = bp.icon;
          const isActive = active === bp.key;
          return (
            <button
              key={bp.key}
              onClick={() => onChange(bp.key)}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}
              `}
            >
              <Icon className="size-3.5" />
              {bp.label}
            </button>
          );
        })}
      </div>

      <button
        onClick={onInfoToggle}
        className={`
          flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
          ${infoOpen ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}
        `}
      >
        <Info className="size-3.5" />
        Info
      </button>
    </div>
  );
};
