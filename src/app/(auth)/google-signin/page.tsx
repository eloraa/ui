'use client';
import { GoogleLogo } from '@/components/ui/icons';
import { authClient, useSession } from '@/lib/client/auth/auth';
import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function GooglLogin() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push('/discover/components');
    } else {
      authClient.signIn.social({
        provider: 'google',
        callbackURL: '/google-signin/success',
      }).catch((error) => {
        // Send error message to the opener window
        if (window.opener) {
          window.opener.postMessage(
            {
              type: 'google-signin-error',
              message: error?.message || 'Authentication failed'
            },
            window.location.origin
          );

          // Close this popup after a short delay
          setTimeout(() => {
            window.close();
          }, 1000);
        }
      });
    }
  }, [session, router]);

  return (
    <main className="h-svh flex items-center justify-center">
      <div className="relative flex items-center justify-center overflow-hidden rounded-[22px] p-0.5">
        <motion.div
          className="absolute left-[-50%] top-[-50%] h-[200%] w-[200%] bg-[conic-gradient(from_0deg,transparent_0%,#4DAFFE_10%,#4DAFFE_25%,transparent_35%)]"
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
              <GoogleLogo className="size-8" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
