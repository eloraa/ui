'use client';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { ArrowLineDownIcon } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect, useCallback } from 'react';

export const CopyScreen = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleClick = useCallback(() => {
    // Clear previous timeouts
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (animationTimeoutRef.current) clearTimeout(animationTimeoutRef.current);

    setIsCopied(true);
    setIsAnimating(true);

    timeoutRef.current = setTimeout(() => {
      setIsCopied(false);
      animationTimeoutRef.current = setTimeout(() => setIsAnimating(false), 300);
    }, 2000);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        handleClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (animationTimeoutRef.current) clearTimeout(animationTimeoutRef.current);
    };
  }, [handleClick]);

  return (
    <div className="bg-popover p-1 rounded-full flex items-center gap-1">
      <Button size="lg" className="rounded-full" variant="secondary">
        Save
      </Button>
      <motion.div
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        layout
      >
        <Button
          size="lg"
          className="rounded-full"
          variant="secondary"
          onClick={handleClick}
        >
          <div className="relative">
            <AnimatePresence initial={false}>
              <motion.span
                key={isCopied ? 'copied' : 'copy'}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ type: 'spring', damping: 15, stiffness: 300 }}
                className="absolute inset-0"
              >
                {isCopied ? 'Copied..' : 'Copy'}
              </motion.span>
            </AnimatePresence>
            <span className="invisible">{isCopied ? 'Copied..' : 'Copy'}</span>
          </div>
          <motion.div
            className="flex items-center gap-2 overflow-hidden"
            initial={{ width: 0, opacity: 0 }}
            animate={{
              width: isHovered && !isCopied && !isAnimating ? 'auto' : 0,
              opacity: isHovered && !isCopied && !isAnimating ? 1 : 0,
            }}
            transition={{
              type: 'spring',
              damping: 20,
              stiffness: 300,
            }}
          >
            <div className="flex items-center gap-2">
              <Kbd className="bg-foreground/10 text-[10px]">Ctrl</Kbd>
              <Kbd className="bg-foreground/10 text-[10px]">C</Kbd>
            </div>
          </motion.div>
        </Button>
      </motion.div>
      <Button size="icon-lg" className="rounded-full" variant="secondary">
        <ArrowLineDownIcon />
        <span className="sr-only">Download</span>
      </Button>
    </div>
  );
};
