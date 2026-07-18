'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import type { ColumnConfig, PaginatedResult } from '@/types';

export default function ClientCertificatesPage() {
  const [data, setData] = useState<PaginatedResult<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/certificates?limit=50')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const columns: ColumnConfig[] = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'type', label: 'Type' },
    { key: 'certificateNumber', label: 'N° Certificat' },
    {
      key: 'vessel',
      label: 'Navire',
      render: (v) => (v as Record<string, unknown>)?.name || '-',
    },
    { key: 'issueDate', label: 'Délivré le', render: (v) => formatDate(v as string) },
    {
      key: 'expiryDate',
      label: 'Expire le',
      render: (v) => {
        if (!v) return '-';
        const d = new Date(v as string);
        const isExpiring = d.getTime() < Date.now() + 30 * 24 * 60 * 60 * 1000;
        return <Badge variant={isExpiring ? 'danger' : 'default'}>{formatDate(v as string)}</Badge>;
      },
    },
    {
      key: 'status',
      label: 'Statut',
      render: (v) => <Badge variant={v === 'VALIDATED' ? 'success' : 'warning'}>{v as string}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Certificats" description="Certificats des navires" />
      <DataTable columns={columns} data={data?.data || []} isLoading={loading} emptyMessage="Aucun certificat" />
    </div>
  );
}
