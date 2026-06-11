'use client';

import { useState } from 'react';

export default function TestComponent() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <h2 className="text-lg font-semibold">Test Component</h2>
      <p className="text-muted-foreground text-sm">This is a registry component example.</p>
      <button
        onClick={() => setCount(c => c + 1)}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:opacity-90 transition-opacity"
      >
        Clicked {count} times
      </button>
    </div>
  );
}
