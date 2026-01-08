'use client';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { KeyRoundIcon, MailIcon, ArrowLeftIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GoogleLogo } from '@/components/ui/icons';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { useMeasure } from '@/hooks/use-measure';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { authClient } from '@/lib/client/auth';
import Link from 'next/link';
import { OneTapPrompt } from './onetap-prompt';

type ViewState = 'default' | 'email-form' | 'passkey-processing' | 'google-processing';

const emailSigninSchema = z.object({
  email: z.email('Please enter a valid email'),
});

export const Signin = () => {
  const [viewState, setViewState] = useState<ViewState>('default');
  const [ref, bounds] = useMeasure<HTMLDivElement>();
  const [passkeyError, setPasskeyError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof emailSigninSchema>>({
    resolver: zodResolver(emailSigninSchema),
    defaultValues: {
      email: '',
    },
  });

  // Preload passkeys for autofill
  useEffect(() => {
    const preloadPasskeys = async () => {
      if (typeof window === 'undefined') return;

      // Check if browser supports conditional UI
      if (!window.PublicKeyCredential || !(await window.PublicKeyCredential.isConditionalMediationAvailable?.())) {
        return;
      }

      // Preload passkeys for autofill
      void authClient.signIn.passkey({
        autoFill: true,
        fetchOptions: {
          onSuccess() {
            window.location.href = '/dashboard';
          },
          onError(context) {
            console.error('Passkey autofill failed:', context.error.message);
          },
        },
      });
    };

    void preloadPasskeys();
  }, []);

  const handleEmailSubmit = (values: z.infer<typeof emailSigninSchema>) => {
    // Handle email signin logic here
    console.log('Email signin:', values);
  };

  const handlePasskeySignin = async () => {
    setViewState('passkey-processing');
    setPasskeyError(null);

    const { error } = await authClient.signIn.passkey({
      fetchOptions: {
        onSuccess() {
          // Redirect to dashboard after successful authentication
          window.location.href = '/dashboard';
        },
        onError(context) {
          console.error('Passkey authentication failed:', context.error.message);
        },
      },
    });

    if (error) {
      setPasskeyError(error.message || 'Authentication failed');
    }
  };

  const handleGoogleSignin = () => {
    setViewState('google-processing');
    setGoogleError(null);

    const dualScreenLeft = window.screenLeft ?? window.screenX;
    const dualScreenTop = window.screenTop ?? window.screenY;

    const width = window.innerWidth ?? document.documentElement.clientWidth ?? screen.width;
    const height = window.innerHeight ?? document.documentElement.clientHeight ?? screen.height;

    const systemZoom = width / window.screen.availWidth;

    const left = (width - 400) / 2 / systemZoom + dualScreenLeft;
    const top = (height - 650) / 2 / systemZoom + dualScreenTop;

    const newWindow = window.open('/google-signin', 'Google Sign In', `width=${400 / systemZoom},height=${650 / systemZoom},top=${top},left=${left}`);

    if (!newWindow) {
      setGoogleError('Failed to open authentication window');
      return;
    }

    newWindow.focus();

    // Listen for messages from the popup
    const handleMessage = (event: MessageEvent) => {
      // Verify the message is from our domain
      if (event.origin !== window.location.origin) return;

      if (event.data.type === 'google-signin-success') {
        window.removeEventListener('message', handleMessage);
        window.location.href = '/discover';
      } else if (event.data.type === 'google-signin-error') {
        window.removeEventListener('message', handleMessage);
        setGoogleError(event.data.message || 'Authentication failed');
        setViewState('default');
      }
    };

    window.addEventListener('message', handleMessage);

    // Fallback: detect if user closed the popup without completing auth
    // Use a more robust approach that doesn't rely on window.closed
    let authCompleted = false;
    const handleBeforeUnload = () => {
      authCompleted = true;
    };

    // Set a timeout to check if auth was completed
    const timeoutId = setTimeout(() => {
      if (!authCompleted) {
        window.removeEventListener('message', handleMessage);
        setGoogleError('Authentication timed out');
        setViewState('default');
      }
    }, 300000); // 5 minute timeout

    // Cleanup
    const cleanup = () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      clearTimeout(timeoutId);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Store cleanup function for later use
    (window as Window & { __googleSigninCleanup?: () => void }).__googleSigninCleanup = cleanup;
  };

  const handleBackToDefault = () => {
    setViewState('default');
    setPasskeyError(null);
    setGoogleError(null);
  };

  return (
    <div className="w-full md:max-w-sm md:bg-popover p-4 rounded-2xl">
      <OneTapPrompt />
      <div className="flex items-center justify-center py-6 relative">
        {(viewState === 'email-form' || viewState === 'passkey-processing' || viewState === 'google-processing') && (
          <button
            onClick={handleBackToDefault}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-muted text-foreground flex h-8 w-8 items-center justify-center rounded-full transition-transform focus:scale-95 active:scale-75"
          >
            <ArrowLeftIcon className="size-4" />
          </button>
        )}
        <div>
          <Link href="/">
            <Logo className="text-accent size-10" />
          </Link>
        </div>
      </div>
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
            {viewState === 'google-processing' ? (
              <motion.div
                key="google-processing"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-center py-8">
                  <div className="relative flex items-center justify-center overflow-hidden rounded-[22px] p-0.5">
                    <motion.div
                      className={cn(
                        'absolute left-[-50%] top-[-50%] h-[200%] w-[200%]',
                        googleError
                          ? 'bg-[conic-gradient(from_0deg,transparent_0%,#ef4444_10%,#ef4444_25%,transparent_35%)]'
                          : 'bg-[conic-gradient(from_0deg,transparent_0%,#4DAFFE_10%,#4DAFFE_25%,transparent_35%)]'
                      )}
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1.25,
                        repeat: Infinity,
                        ease: 'linear',
                        repeatType: 'loop',
                      }}
                    />
                    <div className="z-1 flex items-center justify-center rounded-[20px] p-1">
                      <div className="flex items-center justify-center rounded-2xl bg-muted p-1">
                        <div className="flex size-16 items-center justify-center rounded-xl">
                          <GoogleLogo className={cn('size-8', googleError && 'text-destructive')} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {googleError && (
                  <div className="text-center space-y-2 px-2">
                    <p className="text-destructive text-sm">{googleError}</p>
                  </div>
                )}
              </motion.div>
            ) : viewState === 'passkey-processing' ? (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-center py-8">
                  <div className="relative flex items-center justify-center overflow-hidden rounded-[22px] p-0.5">
                    <motion.div
                      className={cn(
                        'absolute left-[-50%] top-[-50%] h-[200%] w-[200%]',
                        passkeyError
                          ? 'bg-[conic-gradient(from_0deg,transparent_0%,#ef4444_10%,#ef4444_25%,transparent_35%)]'
                          : 'bg-[conic-gradient(from_0deg,transparent_0%,#4DAFFE_10%,#4DAFFE_25%,transparent_35%)]'
                      )}
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1.25,
                        repeat: Infinity,
                        ease: 'linear',
                        repeatType: 'loop',
                      }}
                    />
                    <div className="z-1 flex items-center justify-center rounded-[20px] p-1">
                      <div className="flex items-center justify-center rounded-2xl bg-muted p-1">
                        <div className="flex size-16 items-center justify-center rounded-xl">
                          <KeyRoundIcon className={cn('size-8', passkeyError && 'text-destructive')} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {passkeyError && (
                  <div className="text-center space-y-2 px-2">
                    <p className="text-destructive text-sm">{passkeyError}</p>
                  </div>
                )}
              </motion.div>
            ) : viewState === 'email-form' ? (
              <motion.div
                key="email-form"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              >
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleEmailSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="sr-only">Email</FormLabel>
                          <FormControl>
                            <Input className="h-12 rounded-2xl px-4" type="email" placeholder="Enter your email" autoComplete="email webauthn" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full h-12 rounded-2xl" size="lg">
                      Continue
                    </Button>
                  </form>
                </Form>
              </motion.div>
            ) : (
              <motion.div
                key="buttons"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                className="space-y-1"
              >
                <div className="w-full p-1">
                  <Button onClick={handleGoogleSignin} variant="secondary" size="lg" className="w-full h-11 rounded-full gap-2">
                    <GoogleLogo className="size-4" />
                    Sign in with Google
                  </Button>
                </div>
                <div className="w-full p-1">
                  <Button onClick={() => setViewState('email-form')} variant="secondary" size="lg" className="w-full h-11 rounded-full gap-2">
                    <MailIcon className="size-4" />
                    Sign in with Email
                  </Button>
                </div>
                <div className="w-full p-1">
                  <Button onClick={handlePasskeySignin} variant="secondary" size="lg" className="w-full h-11 rounded-full gap-2">
                    <KeyRoundIcon className="size-4" />
                    Sign in with Passkey
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
