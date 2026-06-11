import { Suspense } from 'react';
import { RegistryRenderer } from '@/components/main/preview/registry-renderer';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function PreviewPage({ params }: Props) {
  const { slug } = await params;

  return (
    <div className="flex items-center justify-center min-h-dvh">
      <RegistryRenderer name={slug} />
    </div>
  );
}
