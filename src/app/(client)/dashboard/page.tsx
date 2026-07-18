'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { StatsCard } from '@/components/ui/stats-card';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { Ship, Activity, FileText, Bell, AlertTriangle } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function ClientDashboard() {
  const [operations, setOperations] = useState<Record<string, unknown>[]>([]);
  const [notifications, setNotifications] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/operations?limit=5&sortBy=createdAt&sortOrder=desc').then((r) => r.json()),
      fetch('/api/notifications').then((r) => r.json()),
    ]).then(([opsRes, notifRes]) => {
      if (opsRes.success) setOperations(opsRes.data.data || []);
      if (notifRes.success) setNotifications(notifRes.data.notifications || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading size="lg" text="Chargement..." />;

  const activeOps = operations.filter((o) => !['OPERATION_CLOSED', 'ARCHIVED'].includes(o.phase as string));

  return (
    <div className="space-y-6">
      <PageHeader title="Mon tableau de bord" description="Suivez vos opérations et documents" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Opérations en cours" value={activeOps.length} icon={<Activity className="h-6 w-6" />} />
        <StatsCard title="Documents" value={0} icon={<FileText className="h-6 w-6" />} />
        <StatsCard title="Notifications" value={notifications.length} icon={<Bell className="h-6 w-6" />} />
        <StatsCard title="Alertes" value={0} icon={<AlertTriangle className="h-6 w-6" />} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Opérations récentes</CardTitle>
        </CardHeader>
        <CardContent>
          {operations.length === 0 ? (
            <p className="text-sm text-gray-500">Aucune opération</p>
          ) : (
            <div className="space-y-3">
              {operations.map((op) => (
                <div key={op.id as string} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">{op.operationNumber as string}</p>
                    <p className="text-xs text-gray-500">{op.productType as string} - {formatDate(op.createdAt as string)}</p>
                  </div>
                  <Badge>{op.phase as string}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
