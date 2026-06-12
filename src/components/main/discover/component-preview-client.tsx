'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BreakpointBar, breakpoints, type Breakpoint } from '@/components/main/preview/breakpoint-bar';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { X, FileCode, Info } from 'lucide-react';
import registryManifest from '@registry/manifest.json';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CodeBlock } from '@/components/ui/codeblock';
import { useTheme } from '@/store/theme';
import { BunIcon, NPMIcon, PnpmIcon } from '@/components/ui/icons';

interface ComponentPreviewClientProps {
  slug: string;
  title?: string;
  brand?: { name: string; image: string | null } | null;
  keywords?: { id: number; name: string }[];
  dependencies?: string[];
  children?: ReactNode;
}

const PANEL_WIDTH = 520;

function InfoPanelContent({ slug, dependencies, children }: { slug: string; dependencies?: string[]; children: ReactNode }) {
  const [tab, setTab] = useState<'info' | 'code'>(() => {
    if (typeof document === 'undefined') return 'info';
    const value = '; ' + document.cookie;
    const parts = value.split('; discoverInfoTab=');
    if (parts.length === 2) {
      const v = parts.pop()?.split(';').shift();
      if (v === 'code' || v === 'info') return v;
    }
    return 'info';
  });
  const PKG_CMD: Record<string, string> = { npm: 'npx', pnpm: 'pnpx', bun: 'bunx' };

  const [pkg, setPkg] = useState<'npm' | 'pnpm' | 'bun'>(() => {
    if (typeof document === 'undefined') return 'npm';
    const value = '; ' + document.cookie;
    const parts = value.split('; discoverPkg=');
    if (parts.length === 2) {
      const v = parts.pop()?.split(';').shift();
      if (v === 'npm' || v === 'pnpm' || v === 'bun') return v;
    }
    return 'npm';
  });
  const [activeFile, setActiveFile] = useState(0);
  const entry = registryManifest.find(e => e.name === slug);
    const codeFiles = (entry?.files ?? []).filter(f => !f.path.endsWith('preview.tsx'));
  const { theme } = useTheme();

  const handleTabChange = (t: 'info' | 'code') => {
    setTab(t);
    document.cookie = `discoverInfoTab=${t};path=/;max-age=31536000`;
  };

  const handlePkgChange = (p: 'npm' | 'pnpm' | 'bun') => {
    setPkg(p);
    document.cookie = `discoverPkg=${p};path=/;max-age=31536000`;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 pb-2 shrink-0">
        <div className="flex gap-1 bg-muted rounded-xl p-1.5">
          <Button
            size="lg"
            variant="secondary"
            onClick={() => handleTabChange('info')}
            className={cn('rounded-lg h-9 px-4 dark:bg-muted', tab === 'info' && 'bg-card hover:bg-card/90 dark:bg-foreground/5')}
          >
            <Info className="size-3.5" />
            Info
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => handleTabChange('code')}
            className={cn('rounded-lg h-9 px-4 dark:bg-muted', tab === 'code' && 'bg-card hover:bg-card/90 dark:bg-foreground/5')}
          >
            <FileCode className="size-3.5" />
            Code
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 relative overflow-x-hidden md:pb-24">
        {tab === 'info' && (
          <div className="prose prose-neutral dark:prose-invert text-sm max-w-none px-2 py-2">
            <div className="mb-4 re">
              <h1 className="text-lg mb-2">Installation</h1>
              <div className="flex bg-muted-active rounded-md mb-3 w-fit">
                {(['npm', 'pnpm', 'bun'] as const).map(p => (
                  <Button
                    variant="ghost"
                    key={p}
                    type="button"
                    onClick={() => handlePkgChange(p)}
                    className={cn(
                      'text-xs px-3 py-1.5 rounded-md transition-colors font-medium',
                      pkg === p ? 'bg-card dark:bg-muted-active text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {p === 'bun' && <BunIcon className='size-3' />}
                    {p === 'npm' && <NPMIcon className='size-3' />}
                    {p === 'pnpm' && <PnpmIcon  className='size-3'/>}

                    {p}
                  </Button>
                ))}
              </div>
              <div>
                <div className="overflow-hidden code-wrapper hide-scrollbar p-2 bg-muted-active relative">
                  <CodeBlock theme={theme === 'dark' ? 'vesper' : 'ayu-light'} lang="bash">
                    {`${PKG_CMD[pkg]} shadcn@latest add https://uui.app/r/${slug}.json`}
                  </CodeBlock>
                </div>
              </div>
            </div>
            {children}
            {dependencies && dependencies.length > 0 && (
              <div className="mb-4">
                <h1 className="text-lg mb-2">Dependencies</h1>
                <div className="flex flex-wrap gap-2">
                  {dependencies.map(d => (
                    <span key={d} className="text-xs bg-muted px-2 py-1 rounded-md">{d}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {tab === 'code' && codeFiles.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap sticky top-0 border-b bg-background z-10">
              {codeFiles.map((f, i) => (
                <Button variant="ghost" key={f.path} onClick={() => setActiveFile(i)} className={cn('rounded-none border-b-2 h-11', activeFile === i && 'border-b-accent')}>
                  <FileCode className="size-3" />
                  {f.path.split('/').pop()}
                </Button>
              ))}
            </div>
            <div className="overflow-auto code-wrapper px-2 relative">
              <CodeBlock theme={theme === 'dark' ? 'vesper' : 'vitesse-light'} lang="tsx">
                {codeFiles[activeFile].content}
              </CodeBlock>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const ComponentPreviewClient = ({ slug, title, brand, keywords, dependencies, children }: ComponentPreviewClientProps) => {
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
    <div>
      <div className="flex h-[calc(100svh-52px)] container">
        <div ref={wrapperRef} className="relative rounded-xl overflow-hidden bg-card flex-1 min-w-0 h-[calc(100svh-8rem)] flex items-center justify-center">
          <div
            style={{
              width: fixedWidth ? `${fixedWidth}px` : '100%',
              height: fixedWidth && scale < 1 ? `${100 / scale}%` : '100%',
              transform: fixedWidth && scale < 1 ? `scale(${scale})` : undefined,
              transformOrigin: 'top center',
            }}
            className="bg-card absolute inset-y-0"
          >
            <iframe src={`/preview/${slug}`} className="size-full border-0" title={`${slug} preview`} />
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
              <div style={{ width: PANEL_WIDTH }} className="h-full overflow-hidden bg-background relative">
                <button onClick={() => setInfoOpen(false)} className="absolute top-4 right-4 z-10 text-muted-foreground hover:text-foreground transition-colors">
                  <X className="size-4" />
                </button>
                <InfoPanelContent slug={slug} dependencies={dependencies}>{children}</InfoPanelContent>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BreakpointBar active={activeBp} onChange={setActiveBp} infoOpen={infoOpen} onInfoToggle={() => setInfoOpen(v => !v)} slug={slug} />

      <Drawer open={infoOpen && isMobile} onOpenChange={setInfoOpen} direction="bottom">
        <DrawerContent>
          <DrawerHeader className="sr-only">
            <DrawerTitle>Information</DrawerTitle>
          </DrawerHeader>
          <div className="px-0 pb-6 max-h-[70vh] overflow-y-auto pt-2">
            <InfoPanelContent slug={slug} dependencies={dependencies}>{children}</InfoPanelContent>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};
