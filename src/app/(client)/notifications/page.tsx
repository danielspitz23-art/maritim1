'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { EmptyState } from '@/components/ui/empty-state';
import { toast } from '@/components/ui/toast';
import { Bell, CheckCheck } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

export default function ClientNotificationsPage() {
  const [notifications, setNotifications] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = () => {
    setLoading(true);
    fetch('/api/notifications')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setNotifications(json.data.notifications || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifs(); }, []);

  const markAllAsRead = async () => {
    const res = await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllAsRead: true }),
    });
    const json = await res.json();
    if (json.success) {
      toast('Toutes les notifications marquées comme lues', { type: 'success' });
      fetchNotifs();
    }
  };

  if (loading) return <Loading size="lg" text="Chargement..." />;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" description={`${unreadCount} non lue(s)`}>
        {unreadCount > 0 ? (
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCheck className="mr-2 h-4 w-4" />
            Tout marquer comme lu
          </Button>
        ) : null}
      </PageHeader>

      {notifications.length === 0 ? (
        <EmptyState icon={<Bell className="h-12 w-12" />} title="Aucune notification" description="Vous n'avez pas encore de notifications" />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <Card key={n.id as string} variant={n.isRead ? 'flat' : 'bordered'}>
              <CardContent className="flex items-start justify-between p-4">
                <div>
                  <p className={`text-sm font-medium ${n.isRead ? '' : 'text-brand-700 dark:text-brand-300'}`}>
                    {n.title as string}
                    {!n.isRead ? <span className="ml-2 inline-block h-2 w-2 rounded-full bg-brand-500" /> : null}
                  </p>
                  {n.message ? <p className="mt-1 text-xs text-gray-500">{n.message as string}</p> : null}
                  <p className="mt-1 text-xs text-gray-400">{formatDateTime(n.createdAt as string)}</p>
                </div>
                <Badge variant={n.type === 'error' ? 'danger' : n.type === 'warning' ? 'warning' : n.type === 'success' ? 'success' : 'info'}>
                  {n.type as string}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
