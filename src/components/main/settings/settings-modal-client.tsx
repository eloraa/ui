'use client';
import { type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { XIcon } from '@phosphor-icons/react/dist/ssr';

export const SettingsModalClient = ({ children }: { children: ReactNode }) => {
  const router = useRouter();

  return (
    <Dialog
      defaultOpen={true}
      onOpenChange={(open) => {
        if (!open) router.back();
      }}
      modal={false}
    >
      <DialogContent
        className="md:max-w-[765px] flex h-[90dvh] max-h-[640px] w-[95dvw] flex-1 flex-col items-start px-0 py-0 overflow-hidden rounded-3xl z-40 gap-0"
        onPointerDownOutside={e => e.preventDefault()}
        onInteractOutside={e => e.preventDefault()}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription className="sr-only">Account settings</DialogDescription>
        </DialogHeader>
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon-lg"
            className="absolute top-3.5 right-3.5 z-20 rounded-full"
          >
            <XIcon weight="bold" />
          </Button>
        </DialogClose>
        {children}
      </DialogContent>
    </Dialog>
  );
};
