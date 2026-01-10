'use client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { ProfileForm } from './profile-form';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMeasure } from '@/hooks/use-measure';
import { authClient } from '@/lib/client/auth';
import { toast } from 'sonner';
import { User } from '@/lib/server/auth';
import { useRouter } from 'next/navigation';

type ViewState = 'form' | 'updating';

export const EditProfile = ({ className, user }: { className?: string; user: User }) => {
  const router = useRouter();
  const breakpoint = useBreakpoints();
  const [open, setOpen] = useState(false);
  const [viewState, setViewState] = useState<ViewState>('form');
  const [ref, bounds] = useMeasure<HTMLDivElement>();
  const isMobile = breakpoint === 'sm';

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => setViewState('form'), 300);
  };

  const handleSubmit = async (values: { name: string; username: string }) => {
    const hasChanges = values.name !== user.name || values.username !== (user.username ?? '');

    if (!hasChanges) {
      handleClose();
      return;
    }

    setViewState('updating');

    try {
      await authClient.updateUser({
        name: values.name,
        username: values.username,
      });

      handleClose();
      router.refresh();

      setTimeout(() => {
        toast.success('Profile updated successfully');
      }, 100);
    } catch {
      handleClose();
      router.refresh();

      setTimeout(() => {
        toast.error('Failed to update profile. Please try again.');
      }, 100);
    }
  };

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button size="lg" className={cn('rounded-full h-10 px-4 text-base bg-popover text-popover-foreground border border-foreground/5 hover:bg-primary', className)}>
            Edit profile
          </Button>
        </DrawerTrigger>
        <DrawerContent
          className={cn(
            'max-md:max-w-full w-full max-w-xl mx-auto before:inset-0 before:rounded-[24px] before:bg-popover dark:before:bg-popover/95 before:backdrop-blur-2xl before:saturate-150',
            viewState === 'updating' && 'p-0'
          )}
          hideHandle={viewState === 'updating'}
        >
          <DrawerHeader className={viewState === 'updating' ? 'sr-only' : ''}>
            <DrawerTitle className="font-medium text-center">Edit Profile</DrawerTitle>
            <DrawerDescription className="sr-only">Edit your profile</DrawerDescription>
          </DrawerHeader>
          <motion.div
            animate={{
              height: bounds.height > 0 ? bounds.height : 'auto',
            }}
            transition={{
              type: 'spring',
              bounce: 0,
              duration: 0.4,
            }}
            className="will-change-transform px-4 pb-4"
          >
            <div ref={ref}>
              <AnimatePresence mode="popLayout" initial={false}>
                {viewState === 'updating' ? (
                  <motion.div
                    key="updating"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                    className="flex items-center py-4 gap-3 px-4"
                  >
                    <div className="rounded-full border border-foreground/5 p-1">
                      <Spinner className="size-8" />
                    </div>
                    <div className="text-base">Updating your profile</div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                  >
                    <ProfileForm user={user} onClose={handleClose} onSubmit={handleSubmit} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className={cn('rounded-full h-10 px-4 text-base bg-popover text-popover-foreground border border-foreground/5 hover:bg-primary', className)}>
          Edit profile
        </Button>
      </DialogTrigger>
      <DialogContent className={cn('dark:bg-popover/85 backdrop-blur-2xl rounded-[24px]', viewState === 'updating' && 'p-0')}>
        <DialogHeader className={viewState === 'updating' ? 'sr-only' : ''}>
          <DialogTitle className="font-medium text-center">Edit Profile</DialogTitle>
          <DialogDescription className="sr-only">Edit your profile</DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <motion.div
            animate={{
              height: bounds.height > 0 ? bounds.height : 'auto',
            }}
            transition={{
              type: 'spring',
              bounce: 0,
              duration: 0.4,
            }}
            className="will-change-transform"
          >
            <div ref={ref}>
              <AnimatePresence mode="popLayout" initial={false}>
                {viewState === 'updating' ? (
                  <motion.div
                    key="updating"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                    className="flex items-center pb-4 gap-3 px-4"
                  >
                    <div className="rounded-full border border-foreground/5 p-1">
                      <Spinner className="size-8" />
                    </div>
                    <div>Updating your profile</div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                  >
                    <ProfileForm user={user} onClose={handleClose} onSubmit={handleSubmit} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
