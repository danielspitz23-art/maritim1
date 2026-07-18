'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import type { ColumnConfig, PaginatedResult } from '@/types';

export default function ClientCrewPage() {
  const [data, setData] = useState<PaginatedResult<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/crew?limit=50')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const columns: ColumnConfig[] = [
    { key: 'firstName', label: 'Prénom' },
    { key: 'lastName', label: 'Nom' },
    { key: 'position', label: 'Poste' },
    { key: 'rank', label: 'Grade' },
    {
      key: 'isActive',
      label: 'Statut',
      render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Actif' : 'Inactif'}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Équipage" description="Membres de l'équipage" />
      <DataTable columns={columns} data={data?.data || []} isLoading={loading} emptyMessage="Aucun membre" />
    </div>
  );
}
