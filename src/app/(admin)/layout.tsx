import { Sidebar } from '@/components/dashboard/sidebar/sidebar';
import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { QueryProvider } from './providers';
const Dashboard = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session || session.user.role !== 'admin') return notFound();

  return children;
};
export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <style>{`html,body{height:100%;overflow:hidden}`}</style>
      <main className="h-full overflow-hidden flex">
        <QueryProvider>
          <Suspense>
            <Dashboard>
              <Sidebar />
              <div className="w-full overflow-auto min-w-0">{children}</div>
            </Dashboard>
          </Suspense>
        </QueryProvider>
      </main>
    </>
  );
}
