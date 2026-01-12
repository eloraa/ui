import { Home02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { UsersIcon } from 'lucide-react';
import { ComponentType, createElement, SVGProps } from 'react';

export interface NavigationLink {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const navigationLinks = [
  {
    label: 'Home',
    href: '/admin/dashboard',
    icon: props => createElement(HugeiconsIcon, { icon: Home02Icon, className: props.className }),
  },
  {
    label: 'Users',
    href: '/admin/dashboard/users',
    icon: UsersIcon,
  },
] satisfies NavigationLink[];
