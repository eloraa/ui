'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { BuiltinTheme, codeToHtml, type BundledLanguage } from 'shiki';
import { Copy, Check } from 'lucide-react';
import { Button } from './button';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

interface Props {
  children: string;
  lang: BundledLanguage;
  theme?: BuiltinTheme;
}

let highlighterPromise: Promise<void> | null = null;

function ensureHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = import('shiki')
      .then(async ({ createHighlighter }) => {
        const hl = await createHighlighter({
          themes: ['vesper', 'vitesse-light'],
          langs: ['tsx', 'typescript', 'javascript', 'jsx', 'css'],
        });
        return hl;
      })
      .then(() => {});
  }
  return highlighterPromise;
}

export function CodeBlock({ children, lang, theme = 'vesper' }: Props) {
  const [html, setHtml] = useState('');
  const [copied, setCopied] = useState(false);
  const mountedRef = useRef(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    mountedRef.current = true;
    ensureHighlighter().then(() => {
      if (!mountedRef.current) return;
      codeToHtml(children, { lang, theme }).then(setHtml);
    });
    return () => {
      mountedRef.current = false;
    };
  }, [children, lang, theme]);

  const handleCopy = useCallback(async () => {
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    await navigator.clipboard.writeText(children);
    setCopied(true);
    copyTimeoutRef.current = setTimeout(() => setCopied(false), 1500);
  }, [children]);

  const copyButton = (
    <Tooltip open={copied}>
      <TooltipTrigger asChild>
        <Button variant="secondary" size="icon-lg" onClick={handleCopy} className="absolute top-0 right-0 z-10">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          <span className="sr-only">{copied ? 'Copied' : 'Copy'}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{copied ? 'Copied' : 'Click to copy'}</TooltipContent>
    </Tooltip>
  );

  if (!html) {
    return (
      <>
        {copyButton}
        <pre className="p-4 text-sm overflow-x-auto">
          <code>{children}</code>
        </pre>
      </>
    );
  }

  return (
    <>
      {copyButton}
      <div dangerouslySetInnerHTML={{ __html: html }} className="overflow-auto hide-scrollbar" />
    </>
  );
}
