'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GeneralSettings } from './general-settings';
import { SecuritySettings } from './security-settings';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CaretLeftIcon, LockSimpleIcon, PersonSimpleIcon } from '@phosphor-icons/react/dist/ssr';
import type { User } from '@/lib/server/auth';
import type { ComponentType, SVGProps } from 'react';

type SettingsItem = {
  label: string;
  value: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  group: string;
};

const settingsItems: SettingsItem[] = [
  {
    label: 'Account',
    value: 'general',
    icon: (props: SVGProps<SVGSVGElement>) => <PersonSimpleIcon weight="bold" {...props} />,
    group: 'General',
  },
  {
    label: 'Security',
    value: 'security',
    icon: (props: SVGProps<SVGSVGElement>) => <LockSimpleIcon weight="bold" {...props} />,
    group: 'Account',
  },
];

type SettingsProps = {
  user: User;
  isModal?: boolean;
};

export const Settings = ({ user, isModal }: SettingsProps) => {
  const breakpoint = useBreakpoints();
  const isMobile = breakpoint === 'sm';
  const [currentTab, setCurrentTab] = useState('general');
  const [mobileView, setMobileView] = useState<'list' | 'content'>('list');

  useEffect(() => {
    if (isMobile && !isModal) {
      setMobileView('content');
    }
  }, [isMobile, isModal]);

  const groupedItems = settingsItems.reduce(
    (acc, item) => {
      const group = item.group;
      if (!acc[group]) acc[group] = [];
      acc[group].push(item);
      return acc;
    },
    {} as Record<string, typeof settingsItems>,
  );

  const handleBack = () => {
    setMobileView('list');
  };

  return (
    <div className="size-full">
      <div className={cn('size-full', isModal && 'overflow-hidden')}>
        {/* Desktop */}
        <Tabs value={currentTab} orientation="vertical" className="size-full max-md:hidden">
          <TabsList
            className={cn(
              'w-57.75 overflow-y-auto overscroll-none scrollbar-none shrink-0 flex-col gap-1 rounded-l-xl border-r px-3 py-5 h-full! rounded-none! bg-muted items-start justify-start',
              !isModal && !isMobile && 'bg-transparent',
            )}
          >
            {Object.entries(groupedItems).map(([group, items]) => (
              <div key={group} className="w-full first:mt-0 mt-3">
                <div className="px-2 mb-1">
                  <h1 className="text-sm">{group}</h1>
                </div>
                {items.map(item => (
                  <TabsTrigger key={item.value} value={item.value} asChild>
                    <Button
                      variant="ghost"
                      className="data-[state=active]:bg-foreground/5 h-11! max-h-11! shadow-none! border-0! rounded-lg px-3 justify-start w-full"
                      onClick={() => setCurrentTab(item.value)}
                    >
                      <item.icon className="size-5" />
                      {item.label}
                    </Button>
                  </TabsTrigger>
                ))}
              </div>
            ))}
          </TabsList>
          <div className={cn('flex-1 overflow-auto', isModal && 'pb-6')}>
            <TabsContent value="general" className="mt-0">
              <GeneralSettings user={user} />
            </TabsContent>
            <TabsContent value="security" className="mt-0">
              <SecuritySettings user={user} />
            </TabsContent>
          </div>
        </Tabs>

        {/* Mobile */}
        <div className="md:hidden size-full overflow-hidden relative">
          <div className="size-full py-5 px-3">
            {Object.entries(groupedItems).map(([group, items]) => (
              <div key={group} className="mb-3">
                <div className="px-2 mb-1">
                  <h1 className="text-sm">{group}</h1>
                </div>
                <div className="flex flex-col gap-1 -mx-1.5">
                  {items.map(item => (
                    <Button
                      key={item.value}
                      variant="ghost"
                      className="h-11! max-h-11! shadow-none! border-0! rounded-lg px-3 justify-start"
                      onClick={() => {
                        setCurrentTab(item.value);
                        setMobileView('content');
                      }}
                    >
                      <item.icon className="size-5" />
                      {item.label}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {mobileView === 'content' && (
              <motion.div
                key="content"
                initial={{ y: '100%', opacity: 0, skewY: 2 }}
                animate={{ y: 0, opacity: 1, skewY: 0 }}
                exit={{ y: '100%', opacity: 0, skewY: 2 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="absolute inset-0 size-full bg-background"
              >
                <div className="flex items-center gap-2 px-3 py-3 border-b border-border">
                  <Button variant="ghost" size="icon" onClick={handleBack}>
                    <CaretLeftIcon weight="bold" className="size-5" />
                  </Button>
                  <span className="text-sm font-medium">{settingsItems.find(item => item.value === currentTab)?.label}</span>
                </div>
                <div className="overflow-auto h-[calc(100%-53px)]">
                  {currentTab === 'general' && <GeneralSettings user={user} />}
                  {currentTab === 'security' && <SecuritySettings user={user} />}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
