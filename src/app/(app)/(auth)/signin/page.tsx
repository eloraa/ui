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
const SignInComponent = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (session) redirect('/discover/components');
  return (
    <main className="h-svh flex items-center justify-center">
      <Signin />
    </main>
  );
};
export default async function SigninPage() {
  return (
    <Suspense
      fallback={
        <main className="h-svh flex items-center justify-center">
          <Spinner className="size-8" />
        </main>
      }
    >
      <SignInComponent />
    </Suspense>
  );
}
