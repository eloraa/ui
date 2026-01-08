import { Metadata } from 'next';
import { Signin } from './signin';
import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Spinner } from '@/components/ui/spinner';

export const metadata: Metadata = {
  title: 'Get started | UI',
};
export default async function SigninPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (session) return redirect('/discover/screens');
  return (
    <main className="h-svh flex items-center justify-center">
      <Suspense fallback={<Spinner className="size-8" />}>
        <Signin />
      </Suspense>
    </main>
  );
}
