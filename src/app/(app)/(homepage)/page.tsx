import { Banner } from '@/components/homepage/banner/banner';
import { Features } from '@/components/homepage/banner/features';
import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
const Redirect = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    return redirect('/discover/components');
  }

  return null;
};

export default async function HomePage() {
  return (
    <main className="bg-background">
      <Banner />
      <Features />
      <Suspense>
        <Redirect />
      </Suspense>
    </main>
  );
}
