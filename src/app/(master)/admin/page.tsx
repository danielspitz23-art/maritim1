'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { Users, Building2, Activity } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { ColumnConfig } from '@/types';

export default function AdminPage() {
  const [users, setUsers] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/users?limit=100')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setUsers(json.data?.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const columns: ColumnConfig[] = [
    { key: 'firstName', label: 'Prénom' },
    { key: 'lastName', label: 'Nom' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Rôle',
      render: (v) => <Badge variant="info">{v as string}</Badge>,
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (v) => <Badge variant={v ? 'success' : 'danger'}>{v ? 'Actif' : 'Inactif'}</Badge>,
    },
    { key: 'lastLoginAt', label: 'Dernière connexion', render: (v) => v ? formatDate(v as string) : '-' },
  ];

  if (loading) return <Loading size="lg" text="Chargement..." />;

  return (
    <div className="space-y-6">
      <PageHeader title="Administration" description="Gestion des utilisateurs et de la plateforme" />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <Users className="h-8 w-8 text-brand-500" />
            <div>
              <p className="text-2xl font-bold">{users.length}</p>
              <p className="text-sm text-gray-500">Utilisateurs</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <Building2 className="h-8 w-8 text-brand-500" />
            <div>
              <p className="text-2xl font-bold">1</p>
              <p className="text-sm text-gray-500">Sociétés</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <Activity className="h-8 w-8 text-brand-500" />
            <div>
              <p className="text-2xl font-bold">{users.filter((u) => u.isActive).length}</p>
              <p className="text-sm text-gray-500">Actifs</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Utilisateurs</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={users} emptyMessage="Aucun utilisateur" />
        </CardContent>
      </Card>
    </div>
  );
}
