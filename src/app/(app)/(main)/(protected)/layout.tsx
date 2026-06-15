import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

const Protected = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return redirect('/signin');
  return children;
};
export default async function RootLayout({
  children,
  settingsModal,
}: Readonly<{
  children: React.ReactNode;
  settingsModal: React.ReactNode;
}>) {
  return (
    <Suspense>
      <Protected>
        {children}
        {settingsModal}
      </Protected>
    </Suspense>
  );
}
