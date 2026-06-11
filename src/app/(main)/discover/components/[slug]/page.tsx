import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { fetchPublicComponentBySlug } from '@/api/public/components';
import { FocusIcon } from 'lucide-react';
import registryManifest from '@registry/manifest.json';

interface Props {
  params: Promise<{ slug: string }>;
}

async function ComponentPreviewInner({ slug }: { slug: string }) {
  const hasRegistryComponent = registryManifest.some(e => e.name === slug);

  let component;
  try {
    component = await fetchPublicComponentBySlug(slug);
  } catch {
    if (!hasRegistryComponent) notFound();
  }

  return (
    <div className="container py-8 max-w-5xl">
      {(component) && (
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">{component.title}</h1>
          {component.brand && (
            <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
              {component.brand.image && (
                <img src={component.brand.image} alt={component.brand.name} className="size-5 rounded-full object-cover" />
              )}
              <span>{component.brand.name}</span>
            </div>
          )}
        </div>
      )}

      {component && component.keywords.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-6">
          {component.keywords.map(kw => (
            <span key={kw.id} className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
              {kw.name}
            </span>
          ))}
        </div>
      )}

      {hasRegistryComponent && (
        <div className="mb-8 border border-border rounded-2xl overflow-hidden">
          <iframe
            src={`/preview/${slug}`}
            title={`${slug} preview`}
            className="w-full h-[400px]"
          />
        </div>
      )}

      {component && component.images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {component.images.map((img, i) => (
            <div key={i} className="aspect-video bg-muted rounded-2xl overflow-hidden">
              <img src={img} alt={`${component.title} screenshot ${i + 1}`} className="size-full object-cover" />
            </div>
          ))}
        </div>
      )}

      {component && component.images.length === 0 && !hasRegistryComponent && (
        <div className="aspect-video bg-muted rounded-2xl flex items-center justify-center">
          <FocusIcon className="size-10 text-muted-foreground/40" />
        </div>
      )}
    </div>
  );
}

async function ComponentPreviewPageInner({ params }: Props) {
  const { slug } = await params;
  return <ComponentPreviewInner slug={slug} />;
}

function PreviewFallback() {
  return (
    <div className="container py-8 max-w-5xl">
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-1/3 bg-muted rounded" />
        <div className="h-5 w-1/4 bg-muted rounded" />
        <div className="h-[400px] bg-muted rounded-2xl" />
      </div>
    </div>
  );
}

export default function ComponentPreviewPage({ params }: Props) {
  return (
    <Suspense fallback={<PreviewFallback />}>
      <ComponentPreviewPageInner params={params} />
    </Suspense>
  );
}
