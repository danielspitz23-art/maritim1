'use client';

import * as React from 'react';
import { Sidebar } from './sidebar';
import { masterNavItems } from '@/types/master';

interface MasterLayoutProps {
  children: React.ReactNode;
  user: { firstName: string; lastName: string; role: string };
  onLogout: () => void;
}

export function MasterLayout({ children, user, onLogout }: MasterLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar
        items={masterNavItems}
        title="Marine Manager"
        edition="master"
        user={user}
        onLogout={onLogout}
      />
      <main className="flex-1 overflow-auto p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
