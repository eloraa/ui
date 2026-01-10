import { CollectionPlaceholder } from '@/components/homepage/banner/examples/collection-placeholder';
import { EditProfile } from '@/components/main/profile/edit-profile';
import { ProfileSkeleton } from '@/components/skeletons/profile-skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { auth } from '@/lib/server/auth';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { Suspense } from 'react';

export async function generateMetadata(): Promise<Metadata> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return {
    title: `${session?.user.name || ''}${session?.user.username ? ` @${session?.user.username}` : ''} | UI`,
  };
}

const Profile = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) return null;
  const { user } = session;
  return (
    <main>
      <div className="py-14 container">
        <div>
          <div>
            <Avatar className="size-24 md:size-26 rounded-full [corner-shape:squircle] bg-muted overflow-hidden">
              {user.image && <AvatarImage className="rounded-none" src={user.image} alt={user.name} />}
              <AvatarFallback className="text-2xl md:text-4xl font-bold rounded-none">{user.name[0]}</AvatarFallback>
            </Avatar>
            <h1 className="font-semibold text-2xl md:text-[38px] mt-6 tracking-[-.01em]">{user.name}</h1>

            {user.username && (
              <div className="mt-2 text-foreground/80 font-medium">
                <span>@{user.username}</span>
              </div>
            )}
          </div>

          <div className="mt-6">
            <EditProfile user={user} />
          </div>
        </div>

        <div className="py-16">
          <div className="flex items-center justify-center">
            <div className="text-center space-y-6 w-full">
              <div className="w-full">
                <CollectionPlaceholder />
              </div>
              <div>
                <div className="font-semibold md:text-lg">No collections</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default async function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <Profile />
    </Suspense>
  );
}
