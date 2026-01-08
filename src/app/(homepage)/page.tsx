import { Banner } from '@/components/homepage/banner/banner';
import { Features } from '@/components/homepage/banner/features';
import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    return redirect('/discover/screens');
  }
  return (
    <main className="bg-background">
      <Banner />
      <Features />
    </main>
  );
}
