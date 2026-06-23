'use client';

import * as React from 'react';
import { SnapchatLoader } from './snapchat-loader';

// ─── Page content ─────────────────────────────────────────────────────────────

function AppContent() {
  return (
    <div className="h-full flex items-center justify-center bg-background">
      <p className="text-sm font-medium text-muted-foreground select-none">
        Swipe down to see the loader
      </p>
    </div>
  );
}

// ─── Example ─────────────────────────────────────────────────────────────────

export function SnapchatLoaderExample() {
  return (
    <div className="relative w-full h-svh">
      <SnapchatLoader
        maxPullHeight={120}
        loadingDuration={2400}
        accentColor="#1a1a1a"
        resistance={0.45}
        zoneClassName="bg-[#FEDD1A]"
      >
        <AppContent />
      </SnapchatLoader>
    </div>
  );
}

export { SnapchatLoader } from './snapchat-loader';
