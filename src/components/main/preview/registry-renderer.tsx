'use client';

import { Suspense } from 'react';
import { registry } from '@registry/index';
import { notFound } from 'next/navigation';

function RegistryComponentInner({ name }: { name: string }) {
  const Component = registry[name];

  if (!Component) {
    return notFound();
  }

  return <Component />;
}

export function RegistryRenderer({ name }: { name: string }) {
  return (
    <Suspense>
      <RegistryComponentInner name={name} />
    </Suspense>
  );
}
