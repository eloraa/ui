import { auth } from '@/lib/server/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Settings } from './settings';

export async function SettingsContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/signin');

  return <Settings user={session.user} />;
}
