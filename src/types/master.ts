import type { NavItem } from './index';

export const masterNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  {
    label: 'Fleet',
    href: '/fleet',
    icon: 'Ship',
    children: [
      { label: 'Vessels', href: '/fleet/vessels' },
      { label: 'Certificates', href: '/fleet/certificates' },
      { label: 'Maintenance', href: '/fleet/maintenance' },
    ],
  },
  {
    label: 'Operations',
    href: '/operations',
    icon: 'Activity',
    children: [
      { label: 'Active', href: '/operations?status=active' },
      { label: 'Completed', href: '/operations?status=completed' },
      { label: 'Drafts', href: '/operations?status=draft' },
    ],
  },
  { label: 'Crew', href: '/crew', icon: 'Users' },
  { label: 'Clients', href: '/clients', icon: 'Building2' },
  {
    label: 'Finance',
    href: '/finance',
    icon: 'DollarSign',
    children: [
      { label: 'Invoices', href: '/finance/invoices' },
      { label: 'Reports', href: '/finance/reports' },
    ],
  },
  { label: 'Reports', href: '/reports', icon: 'BarChart3' },
  { label: 'Administration', href: '/admin', icon: 'Shield', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { label: 'Settings', href: '/settings', icon: 'Settings' },
];

export type MasterRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'CMM' | 'RM' | 'OPR' | 'LOG' | 'AGT' | 'CUS' | 'CPT' | 'QHSE' | 'DIR' | 'AUDIT';
