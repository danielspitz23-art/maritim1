'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { StatsCard } from '@/components/ui/stats-card';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { Ship, Activity, DollarSign, Users, AlertTriangle, FileText, TrendingUp, Clock } from 'lucide-react';
import type { DashboardMetrics } from '@/types';
import { formatDate } from '@/lib/utils';

export default function MasterDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentOps, setRecentOps] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/operations?limit=5&sortBy=createdAt&sortOrder=desc').then((r) => r.json()),
      fetch('/api/operations/stats').then((r) => r.json()),
    ]).then(([ops, stats]) => {
      setRecentOps(ops.data || []);
      setMetrics(stats.data || null);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading size="lg" text="Chargement du tableau de bord..." />;

  return (
    <div className="space-y-6">
      <PageHeader title="Tableau de bord" description="Vue d'ensemble de votre flotte et opérations" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Opérations actives" value={metrics?.activeOperations || 0} icon={<Activity className="h-6 w-6" />} />
        <StatsCard title="Navires" value={metrics?.vesselUtilization || 0} icon={<Ship className="h-6 w-6" />} description="Taux d'utilisation" />
        <StatsCard title="Revenu mensuel" value={`${(metrics?.monthlyRevenue || 0).toLocaleString()} €`} icon={<DollarSign className="h-6 w-6" />} />
        <StatsCard title="Équipage en service" value={metrics?.crewOnDuty || 0} icon={<Users className="h-6 w-6" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Opérations récentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentOps.length === 0 ? (
              <p className="text-sm text-gray-500">Aucune opération récente</p>
            ) : (
              <div className="space-y-3">
                {recentOps.map((op: Record<string, unknown>) => (
                  <div key={op.id as string} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="text-sm font-medium">{op.operationNumber as string}</p>
                      <p className="text-xs text-gray-500">{op.productType as string} - {formatDate(op.createdAt as string)}</p>
                    </div>
                    <Badge variant={op.phase === 'DELIVERED' || op.phase === 'BDN_SIGNED' ? 'success' : op.phase === 'DRAFT' ? 'warning' : 'info'}>
                      {op.phase as string}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Alertes & Échéances
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {metrics?.certificatesExpiring ? (
                <div className="flex items-center justify-between rounded-lg border border-yellow-200 bg-yellow-50 p-3 dark:border-yellow-900 dark:bg-yellow-900/20">
                  <div>
                    <p className="text-sm font-medium">Certificats expirant bientôt</p>
                    <p className="text-xs text-gray-500">{metrics.certificatesExpiring} certificat(s) arrivent à expiration</p>
                  </div>
                  <Badge variant="warning">{metrics.certificatesExpiring}</Badge>
                </div>
              ) : null}
              {metrics?.openIncidents ? (
                <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-900/20">
                  <div>
                    <p className="text-sm font-medium">Incidents ouverts</p>
                    <p className="text-xs text-gray-500">{metrics.openIncidents} incident(s) en cours</p>
                  </div>
                  <Badge variant="danger">{metrics.openIncidents}</Badge>
                </div>
              ) : null}
              {metrics?.pendingApprovals ? (
                <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-900/20">
                  <div>
                    <p className="text-sm font-medium">Approbations en attente</p>
                    <p className="text-xs text-gray-500">{metrics.pendingApprovals} opération(s) à valider</p>
                  </div>
                  <Badge variant="info">{metrics.pendingApprovals}</Badge>
                </div>
              ) : null}
              {!metrics?.certificatesExpiring && !metrics?.openIncidents && !metrics?.pendingApprovals ? (
                <p className="text-sm text-gray-500">Aucune alerte</p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
