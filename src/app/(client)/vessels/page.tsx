'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import type { ColumnConfig, PaginatedResult } from '@/types';

export default function ClientVesselsPage() {
  const [data, setData] = useState<PaginatedResult<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/vessels?limit=50')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const columns: ColumnConfig[] = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'imoNumber', label: 'IMO' },
    { key: 'flag', label: 'Pavillon' },
    { key: 'vesselType', label: 'Type' },
    { key: 'yearBuilt', label: 'Année' },
    {
      key: 'status',
      label: 'Statut',
      render: (v) => <Badge variant={v === 'active' ? 'success' : 'default'}>{v as string}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Mes navires" description="Consultez votre flotte" />
      <DataTable columns={columns} data={data?.data || []} isLoading={loading} emptyMessage="Aucun navire" />
    </div>
  );
}
