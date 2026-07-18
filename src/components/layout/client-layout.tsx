'use client';

import * as React from 'react';
import { Sidebar } from './sidebar';
import { clientNavItems } from '@/types/client';

interface ClientLayoutProps {
  children: React.ReactNode;
  user: { firstName: string; lastName: string; role: string };
  onLogout: () => void;
}

export function ClientLayout({ children, user, onLogout }: ClientLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar
        items={clientNavItems}
        title="Marine Manager"
        edition="client"
        user={user}
        onLogout={onLogout}
      />
      <main className="flex-1 overflow-auto p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
