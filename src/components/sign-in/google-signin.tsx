'use client';

import { Button } from '../../ui/button';
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from '../../ui/spinner';
import { useAuthStore } from '@/store/auth';
import { GoogleLogo } from '../../ui/icons';

type GoogleLoginProps = React.ComponentPropsWithoutRef<typeof Button> & {
  onClick?: () => void;
};

export {};

declare global {
  interface Window {
    onLoginSuccess?: () => void;
  }
}

export const GoogleLogin = forwardRef<HTMLButtonElement, GoogleLoginProps>(({ className, onClick, ...props }, ref) => {
  const { isGoogleSignInLoading, setGoogleSignInLoading } = useAuthStore();

  const popupCenter = (url: string, title: string) => {
    if (onClick) return onClick();
    setGoogleSignInLoading(true);
    const dualScreenLeft = window.screenLeft ?? window.screenX;
    const dualScreenTop = window.screenTop ?? window.screenY;

    const width = window.innerWidth ?? document.documentElement.clientWidth ?? screen.width;

    const height = window.innerHeight ?? document.documentElement.clientHeight ?? screen.height;

    const systemZoom = width / window.screen.availWidth;

    const left = (width - 400) / 2 / systemZoom + dualScreenLeft;
    const top = (height - 650) / 2 / systemZoom + dualScreenTop;

    const newWindow = window.open(url, title, `width=${400 / systemZoom},height=${650 / systemZoom},top=${top},left=${left}`);

    window.onLoginSuccess = () => {
      window.location.href = '/';
      setGoogleSignInLoading(false);
      newWindow?.close();
    };

    window.addEventListener('unload', () => newWindow?.close());

    if (newWindow) {
      newWindow.focus();

      const checkWindowClosed = setInterval(() => {
        if (newWindow.closed) {
          clearInterval(checkWindowClosed);
          setGoogleSignInLoading(false);
        }
      }, 500);
    }
  };
  return (
    <div className="relative overflow-hidden p-1">
      <div className={cn('absolute inset-0 z-10 flex -translate-y-full items-center justify-center transition-transform', isGoogleSignInLoading && 'translate-y-0')}>
        <Spinner className="size-6 *:stroke-20" />
      </div>
      <Button
        ref={ref}
        onClick={() => popupCenter('/google-signin', 'Google Sign In')}
        className={cn('relative flex items-center gap-2 transition-transform max-md:w-full md:mx-auto md:px-16', isGoogleSignInLoading && 'translate-y-[calc(100%+4px)]', className)}
        disabled={isGoogleSignInLoading}
        {...props}
      >
        <div className="size-4">
          <GoogleLogo className="size-full" />
        </div>
        Sign In with Google
      </Button>
    </div>
  );
});

GoogleLogin.displayName = 'GoogleLogin';
