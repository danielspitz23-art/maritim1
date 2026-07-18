'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import type { ColumnConfig, PaginatedResult } from '@/types';

export default function ClientDocumentsPage() {
  const [data, setData] = useState<PaginatedResult<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/documents?limit=50')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const columns: ColumnConfig[] = [
    { key: 'title', label: 'Titre', sortable: true },
    { key: 'type', label: 'Type' },
    {
      key: 'vessel',
      label: 'Navire',
      render: (v) => (v as Record<string, unknown>)?.name || '-',
    },
    { key: 'version', label: 'Version' },
    {
      key: 'status',
      label: 'Statut',
      render: (v) => <Badge variant={v === 'PUBLISHED' ? 'success' : v === 'DRAFT' ? 'warning' : 'default'}>{v as string}</Badge>,
    },
    { key: 'createdAt', label: 'Ajouté le', render: (v) => formatDate(v as string) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Documents" description="Documents et rapports" />
      <DataTable columns={columns} data={data?.data || []} isLoading={loading} emptyMessage="Aucun document" />
    </div>
  );
}
