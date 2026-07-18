'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/toast';
import { Plus, ExternalLink } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';
import type { ColumnConfig, PaginatedResult, SelectOption } from '@/types';

const phaseBadge: Record<string, 'info' | 'warning' | 'success' | 'danger' | 'default'> = {
  DRAFT: 'warning',
  TECHNICAL_REVIEW: 'info',
  GO_APPROVED: 'success',
  BUNKERING_IN_PROGRESS: 'info',
  DELIVERED: 'success',
  BDN_SIGNED: 'success',
  OPERATION_CLOSED: 'default',
  INVOICED: 'info',
  ARCHIVED: 'default',
};

export default function OperationsPage() {
  const [data, setData] = useState<PaginatedResult<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [clients, setClients] = useState<SelectOption[]>([]);
  const [vessels, setVessels] = useState<SelectOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ clientId: '', vesselId: '', productType: 'MGO', quantityRequested: '', nominationRef: '', flashpoint: '' });

  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '20', sortBy, sortOrder, search });
    const res = await fetch(`/api/operations?${params}`);
    const json = await res.json();
    if (json.success) setData(json.data);
    setLoading(false);
  }, [page, sortBy, sortOrder, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (showModal) {
      Promise.all([
        fetch('/api/clients?limit=100').then(r => r.json()),
        fetch('/api/vessels?limit=100').then(r => r.json()),
      ]).then(([clientsRes, vesselsRes]) => {
        if (clientsRes.success) {
          setClients(clientsRes.data.data.map((c: Record<string, unknown>) => ({ label: c.name as string, value: c.id as string })));
        }
        if (vesselsRes.success) {
          setVessels(vesselsRes.data.data.map((v: Record<string, unknown>) => ({ label: v.name as string, value: v.id as string })));
        }
      });
    }
  }, [showModal]);

  const handleCreate = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/operations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, quantityRequested: parseFloat(form.quantityRequested), flashpoint: form.flashpoint ? parseFloat(form.flashpoint) : undefined }),
      });
      const json = await res.json();
      if (json.success) {
        toast('Opération créée', { type: 'success' });
        setShowModal(false);
        setForm({ clientId: '', vesselId: '', productType: 'MGO', quantityRequested: '', nominationRef: '', flashpoint: '' });
        fetchData();
      } else {
        toast(json.error || 'Erreur', { type: 'error' });
      }
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnConfig[] = [
    { key: 'operationNumber', label: 'N° Opération', sortable: true },
    {
      key: 'client',
      label: 'Client',
      render: (v) => (v as Record<string, unknown>)?.name || '-',
    },
    {
      key: 'vessel',
      label: 'Navire',
      render: (v) => (v as Record<string, unknown>)?.name || '-',
    },
    { key: 'productType', label: 'Produit' },
    {
      key: 'quantityRequested',
      label: 'Quantité',
      render: (v) => v ? `${Number(v).toLocaleString()} MT` : '-',
    },
    {
      key: 'phase',
      label: 'Phase',
      render: (v) => <Badge variant={phaseBadge[v as string] || 'default'}>{v as string}</Badge>,
    },
    {
      key: 'createdAt',
      label: 'Créé le',
      sortable: true,
      render: (v) => formatDate(v as string),
    },
    {
      key: 'id',
      label: '',
      render: (v) => (
        <Link href={`/operations/${v}`} className="text-brand-500 hover:underline">
          <ExternalLink className="h-4 w-4" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Opérations" description="Gestion des opérations de bunkering">
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle opération
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={data?.data || []}
        pagination={data?.meta}
        isLoading={loading}
        onSearch={setSearch}
        onSort={(key, order) => { setSortBy(key); setSortOrder(order); }}
        onPaginationChange={(p) => setPage(p.page || 1)}
        emptyMessage="Aucune opération trouvée"
      />

      <Modal open={showModal} onOpenChange={setShowModal} title="Nouvelle opération" size="lg">
        <div className="grid grid-cols-2 gap-4">
          <Select label="Client *" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} options={clients} placeholder="Sélectionner un client" />
          <Select label="Navire *" value={form.vesselId} onChange={(e) => setForm({ ...form, vesselId: e.target.value })} options={vessels} placeholder="Sélectionner un navire" />
          <Select label="Produit" value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })} options={[
            { label: 'MGO (Marine Gas Oil)', value: 'MGO' },
            { label: 'IFO 380', value: 'IFO380' },
            { label: 'LSFO', value: 'LSFO' },
            { label: 'VLSFO', value: 'VLSFO' },
            { label: 'ULSFO', value: 'ULSFO' },
          ]} />
          <Input label="Quantité (MT) *" type="number" step="0.001" value={form.quantityRequested} onChange={(e) => setForm({ ...form, quantityRequested: e.target.value })} />
          <Input label="Réf. Nomination" value={form.nominationRef} onChange={(e) => setForm({ ...form, nominationRef: e.target.value })} />
          <Input label="Point d'éclair (°C)" type="number" step="0.1" value={form.flashpoint} onChange={(e) => setForm({ ...form, flashpoint: e.target.value })} />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
          <Button onClick={handleCreate} isLoading={saving}>Créer l'opération</Button>
        </div>
      </Modal>
    </div>
  );
}
