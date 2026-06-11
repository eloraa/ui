'use client';

import { Suspense } from 'react';
import { registry } from '@registry/index';

function RegistryComponentInner({ name }: { name: string }) {
  const Component = registry[name];

  if (!Component) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
        Component &ldquo;{name}&rdquo; not found in registry
      </div>
    );
  }

  return <Component />;
}

export function RegistryRenderer({ name }: { name: string }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Loading preview...</div>
      }
    >
      <RegistryComponentInner name={name} />
    </Suspense>
  );
}
