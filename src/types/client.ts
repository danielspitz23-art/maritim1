import type { NavItem } from './index';

export const clientNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Vessels', href: '/vessels', icon: 'Ship' },
  { label: 'Crew', href: '/crew', icon: 'Users' },
  { label: 'Certificates', href: '/certificates', icon: 'Shield' },
  { label: 'Documents', href: '/documents', icon: 'FileText' },
  { label: 'Reports', href: '/reports', icon: 'BarChart3' },
  { label: 'Maintenance', href: '/maintenance', icon: 'Wrench' },
  { label: 'Notifications', href: '/notifications', icon: 'Bell' },
  { label: 'Settings', href: '/settings', icon: 'Settings' },
];

export type ClientRole = 'CLIENT' | 'CREW';
