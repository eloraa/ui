import { Suspense } from 'react';
import { RegistryRenderer } from '@/components/main/preview/registry-renderer';

interface Props {
  params: Promise<{ slug: string }>;
}

async function PreviewPageInner({ params }: Props) {
  const { slug } = await params;
  return <RegistryRenderer name={slug} />;
}

export default function PreviewPage({ params }: Props) {
  return (
    <Suspense>
      <PreviewPageInner params={params} />
    </Suspense>
  );
}
