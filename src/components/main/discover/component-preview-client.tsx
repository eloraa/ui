'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BreakpointBar, breakpoints, type Breakpoint } from '@/components/main/preview/breakpoint-bar';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { X, FileCode, Info } from 'lucide-react';
import registryManifest from '@registry/manifest.json';

interface ComponentPreviewClientProps {
  slug: string;
  title?: string;
  brand?: { name: string; image: string | null } | null;
  keywords?: { id: number; name: string }[];
  children?: ReactNode;
}

const PANEL_WIDTH = 520;

function InfoPanelContent({ slug, children }: { slug: string; children: ReactNode }) {
  const [tab, setTab] = useState<'info' | 'code'>('info');
  const [activeFile, setActiveFile] = useState(0);
  const entry = registryManifest.find(e => e.name === slug);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          <button
            onClick={() => setTab('info')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${tab === 'info' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Info className="size-3.5" />
            Info
          </button>
          <button
            onClick={() => setTab('code')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${tab === 'code' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <FileCode className="size-3.5" />
            Code
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {tab === 'info' && (
          <div className="prose prose-neutral dark:prose-invert text-sm max-w-none">
            {children}
          </div>
        )}
        {tab === 'code' && entry?.files && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1">
              {entry.files.map((f, i) => (
                <button
                  key={f.path}
                  onClick={() => setActiveFile(i)}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                    activeFile === i
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <FileCode className="size-3" />
                  {f.path.split('/').pop()}
                </button>
              ))}
            </div>
            <pre className="text-xs leading-relaxed bg-muted rounded-lg p-3 overflow-x-auto">
              <code>{entry.files[activeFile].content}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

export const ComponentPreviewClient = ({ slug, title, brand, keywords, children }: ComponentPreviewClientProps) => {
  const [activeBp, setActiveBp] = useState<Breakpoint>('responsive');
  const [infoOpen, setInfoOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const isMobile = useMediaQuery('(max-width: 767px)');

  const bp = breakpoints.find(b => b.key === activeBp)!;
  const fixedWidth = bp.width;

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || !fixedWidth) {
      setScale(1);
      return;
    }

    const observer = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width;
      setScale(w < fixedWidth ? w / fixedWidth : 1);
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [fixedWidth]);

  return (
    <div className="container py-8">
      {title && (
        <div className="mb-4">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {brand && (
            <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
              {brand.image && <img src={brand.image} alt={brand.name} className="size-5 rounded-full object-cover" />}
              <span>{brand.name}</span>
            </div>
          )}
        </div>
      )}

      {keywords && keywords.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {keywords.map(kw => (
            <span key={kw.id} className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
              {kw.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-4">
        <div ref={wrapperRef} className="relative rounded-xl overflow-hidden border flex-1 min-w-0" style={{ height: 'calc(100vh - 250px)' }}>
          <div
            style={{
              width: fixedWidth ? `${fixedWidth}px` : '100%',
              height: '100%',
              margin: '0 auto',
              transform: fixedWidth && scale < 1 ? `scale(${scale})` : undefined,
              transformOrigin: 'top center',
            }}
            className="bg-background"
          >
            <iframe
              src={`/preview/${slug}`}
              className="size-full border-0"
              title={`${slug} preview`}
            />
          </div>
        </div>

        <AnimatePresence initial={false}>
          {infoOpen && !isMobile && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: PANEL_WIDTH, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="overflow-hidden shrink-0"
            >
              <div style={{ width: PANEL_WIDTH }} className="h-full border border-border rounded-xl overflow-hidden bg-background relative">
                <button
                  onClick={() => setInfoOpen(false)}
                  className="absolute top-4 right-4 z-10 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="size-4" />
                </button>
                <InfoPanelContent slug={slug}>{children}</InfoPanelContent>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BreakpointBar active={activeBp} onChange={setActiveBp} infoOpen={infoOpen} onInfoToggle={() => setInfoOpen(v => !v)} />

      <Drawer open={infoOpen && isMobile} onOpenChange={setInfoOpen} direction="bottom">
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Information</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-6 max-h-[70vh] overflow-y-auto">
            <InfoPanelContent slug={slug}>{children}</InfoPanelContent>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};
