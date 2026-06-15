import { EditProfile } from '@/components/main/profile/edit-profile';
import { ProfileSkeleton } from '@/components/skeletons/profile-skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ComponentCard } from '@/components/main/discover/component-card';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { userLibrary, component, brand } from '@/lib/server/db/schema';
import { eq, desc } from 'drizzle-orm';
import { BookmarkSimpleIcon } from '@phosphor-icons/react/dist/ssr';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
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

  const libraryRows = await db
    .select({
      id: component.id,
      title: component.title,
      slug: component.slug,
      brandId: component.brandId,
      brandName: brand.name,
      brandImage: brand.image,
      images: component.images,
    })
    .from(userLibrary)
    .innerJoin(component, eq(userLibrary.componentId, component.id))
    .leftJoin(brand, eq(component.brandId, brand.id))
    .where(eq(userLibrary.userId, user.id))
    .orderBy(desc(userLibrary.createdAt))
    .limit(8);

  const savedComponents = libraryRows.map(r => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    brandId: r.brandId,
    brand: r.brandId ? { id: r.brandId, name: r.brandName ?? '', image: r.brandImage } : null,
    images: r.images,
  }));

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
          <div className="space-y-6">
            <h2 className="font-semibold text-xl">Library</h2>
            {savedComponents.length > 0 ? (
              <div>
                <div className="grid sm:grid-cols-4 md:grid-cols-5 gap-4">
                  {savedComponents.map(c => (
                    <ComponentCard key={c.id} id={c.id} title={c.title} slug={c.slug} images={c.images} brand={c.brand} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-4">
                <BookmarkSimpleIcon className="size-12 opacity-30" />
                <p className="text-lg font-medium">No saved components</p>
                <p className="text-sm">Save components to your library while browsing</p>
              </div>
            )}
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
