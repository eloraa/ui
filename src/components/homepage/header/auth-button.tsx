import { Button } from '@/components/ui/button';
import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const AuthButton = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    return redirect('/discover/screens');
  }
  return (
    <Button size="lg" variant="outline" className="bg-transparent dark:bg-transparent rounded-full text-sm h-9 px-3" asChild>
      <Link href="/signin">Sign in</Link>
    </Button>
  );
};
