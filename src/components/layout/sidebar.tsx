'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Ship, Activity, Users, Building2, DollarSign, BarChart3, Shield, Settings,
  ChevronDown, ChevronRight, Menu, X,
} from 'lucide-react';
import type { NavItem } from '@/types';

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-5 w-5" />,
  Ship: <Ship className="h-5 w-5" />,
  Activity: <Activity className="h-5 w-5" />,
  Users: <Users className="h-5 w-5" />,
  Building2: <Building2 className="h-5 w-5" />,
  DollarSign: <DollarSign className="h-5 w-5" />,
  BarChart3: <BarChart3 className="h-5 w-5" />,
  Shield: <Shield className="h-5 w-5" />,
  Settings: <Settings className="h-5 w-5" />,
};

interface SidebarProps {
  items: NavItem[];
  title: string;
  edition: 'master' | 'client';
  user: { firstName: string; lastName: string; role: string };
  onLogout: () => void;
}

export function Sidebar({ items, title, edition, user, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);
  const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-3 z-50 rounded-md p-2 hover:bg-gray-100 lg:hidden dark:hover:bg-gray-800"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform dark:border-gray-700 dark:bg-gray-900 lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center gap-2 border-b border-gray-200 px-6 dark:border-gray-700">
          <Ship className="h-7 w-7 text-brand-500" />
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-white">{title}</p>
            <p className="text-xs text-gray-500">{edition === 'master' ? 'Master Edition' : 'Client Portal'}</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          {items.map((item) => {
            const active = isActive(item.href) || (item.children?.some((c) => isActive(c.href)) ?? false);
            const expanded = expandedItems.has(item.label);

            return (
              <div key={item.label} className="mb-1">
                {item.children ? (
                  <>
                    <button
                      onClick={() => toggleExpand(item.label)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        active
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300'
                          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                      )}
                    >
                      {item.icon ? iconMap[item.icon] || null : null}
                      <span className="flex-1 text-left">{item.label}</span>
                      {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                    {expanded ? (
                      <div className="ml-6 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            className={cn(
                              'block rounded-lg px-3 py-2 text-sm transition-colors',
                              isActive(child.href)
                                ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300'
                                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                            )}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300'
                        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                    )}
                  >
                    {item.icon ? iconMap[item.icon] || null : null}
                    <span>{item.label}</span>
                    {item.badge ? (
                      <span className="ml-auto rounded-full bg-safety-500 px-2 py-0.5 text-xs text-white">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 p-4 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-sm font-medium text-white">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-gray-500 truncate">{user.role}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="mt-2 w-full rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            Déconnexion
          </button>
        </div>
      </aside>

      {isOpen ? (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      ) : null}
    </>
  );
}
