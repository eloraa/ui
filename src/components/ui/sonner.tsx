'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { Spinner } from './spinner';
import { cn } from '@/lib/utils';
import { useTheme } from '@/store/theme';
import { CheckIcon, CircleAlertIcon, XIcon } from 'lucide-react';

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      className="toaster group z-99999"
      position="bottom-center"
      icons={{
        success: (
          <div className="rounded-full border border-foreground/5 p-2">
            <CheckIcon className="size-5" />
          </div>
        ),
        loading: (
          <div className="rounded-full border border-foreground/5 p-2">
            <Spinner className="size-5" />
          </div>
        ),
        error: (
          <div className="rounded-full border border-foreground/5 p-2">
            <XIcon className="size-5" />
          </div>
        ),
        info: (
          <div className="rounded-full border border-foreground/5 p-2">
            <CircleAlertIcon className="size-5" />
          </div>
        ),
      }}
      toastOptions={{
        className: cn('!text-base backdrop-blur-2xl rounded-full! h-16! px-4! bg-popover/80! *:data-icon:size-7!'),
        actionButtonStyle: { color: 'var(--muted-foreground)', background: 'var(--muted)' },
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': '12px',
          '--font-size': '14px',
          fontSize: '14px',
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
