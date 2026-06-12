import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { source } from '@/lib/server/fumadocs/source';
import { fetchPublicComponentBySlug } from '@/api/public/components';
import registryManifest from '@registry/manifest.json';
import { ComponentPreviewClient } from '@/components/main/discover/component-preview-client';

interface Props {
  params: Promise<{ slug: string }>;
}

async function DiscoverComponentInner({ slug }: { slug: string }) {
  const hasRegistryComponent = registryManifest.some(e => e.name === slug);

  const page = source.getPage([slug]);
  const MDX = page?.data.body;

  let component;
  try {
    component = await fetchPublicComponentBySlug(slug);
  } catch {
    if (!hasRegistryComponent && !MDX) notFound();
  }

  const frontmatter = page?.data._exports?.frontmatter as Record<string, unknown> | undefined;
  const dependencies = (page?.data.dependencies || frontmatter?.dependencies) as string[] | undefined;

  return (
    <ComponentPreviewClient
      slug={slug}
      title={component?.title}
      brand={component?.brand}
      keywords={component?.keywords}
      dependencies={dependencies}
    >
      {MDX && <MDX />}
    </ComponentPreviewClient>
  );
}

async function DiscoverComponentPageInner({ params }: Props) {
  const { slug } = await params;
  return <DiscoverComponentInner slug={slug} />;
}

export default function DiscoverComponentPage({ params }: Props) {
  return (
    <Suspense>
      <DiscoverComponentPageInner params={params} />
    </Suspense>
  );
}
