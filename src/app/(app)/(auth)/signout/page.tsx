'use client';
import { Spinner } from '@/components/ui/spinner';
import { authClient } from '@/lib/client/auth';
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

function LogoutAction() {
  useEffect(() => {
    const logout = async () => {
      await authClient.signOut();
      redirect('/signin');
    };
    logout();
  }, []);
  return (
    <main className="h-svh flex items-center justify-center container">
      <div className="flex items-center justify-center flex-col gap-4 w-full">
        <Spinner className="size-10" />
        Logging out...
      </div>
    </main>
  );
}

export default function Logout() {
  return <LogoutAction />;
}
