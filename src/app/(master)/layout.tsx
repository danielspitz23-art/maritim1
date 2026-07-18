'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MasterLayout } from '@/components/layout/master-layout';
import { Loading } from '@/components/ui/loading';

export default function MasterRouteLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<{ firstName: string; lastName: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data) => {
        if (!data.success || !data.data) {
          router.push('/login');
          return;
        }
        setUser(data.data);
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loading size="lg" text="Chargement..." />
      </div>
    );
  }

  if (!user) return null;

  return (
    <MasterLayout user={user} onLogout={handleLogout}>
      {children}
    </MasterLayout>
  );
}
