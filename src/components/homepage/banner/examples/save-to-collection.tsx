'use client';
import { Button } from '@/components/ui/button';
import { BookmarkSimpleIcon, LockIcon, PlusIcon } from '@phosphor-icons/react';
import Image from 'next/image';

import dashboardImage from './assets/dashboard.jpg';
import modalImage from './assets/modal.jpg';

export const SaveToCollection = () => {
  return (
    <div className="bg-popover p-1 rounded-[17px] w-full max-w-60 text-left">
      <ul className="w-full">
        <li className="w-full">
          <Button className="w-full justify-start h-11 text-sm text-active-foreground rounded-[13px]" variant="ghost" size="lg">
            <BookmarkSimpleIcon className="size-5" />
            Library
            <LockIcon className="ml-auto" />
          </Button>
        </li>
        <p className="w-full px-3 text-sm text-secondary/70 my-1">Recent</p>
        <li className="w-full">
          <Button className="w-full justify-start h-11 text-sm text-muted-active-foreground rounded-[13px]" variant="ghost" size="lg">
            <figure className="size-5 rounded-sm overflow-hidden">
              <Image src={dashboardImage} alt="Dashboard" className="size-full object-cover border" />
            </figure>
            Dashboards
          </Button>
        </li>
        <p className="w-full px-3 text-sm text-secondary/70 my-1">Collections</p>
        <li className="w-full">
          <Button className="w-full justify-start h-11 text-sm text-muted-active-foreground rounded-[13px]" variant="ghost" size="lg">
            <PlusIcon className="size-5" />
            Create collection
          </Button>
        </li>
        <li className="w-full">
          <Button className="w-full justify-start h-11 text-sm text-muted-active-foreground rounded-[13px]" variant="ghost" size="lg">
            <figure className="size-5 rounded-sm overflow-hidden">
              <Image src={modalImage} alt="Dashboard" className="size-full object-cover border" />
            </figure>
            Modals
          </Button>
        </li>
      </ul>
    </div>
  );
};
