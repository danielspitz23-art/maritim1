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
import { formatNumber, formatDate } from '@/lib/utils';
import Link from 'next/link';
import type { ColumnConfig, PaginatedResult } from '@/types';

export default function VesselsPage() {
  const [data, setData] = useState<PaginatedResult<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '', imoNumber: '', mmsi: '', flag: '', vesselType: '',
    yearBuilt: '', grossTonnage: '', deadweight: '',
  });
  const [saving, setSaving] = useState(false);

  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '20', sortBy, sortOrder, search });
    const res = await fetch(`/api/vessels?${params}`);
    const json = await res.json();
    if (json.success) setData(json.data);
    setLoading(false);
  }, [page, sortBy, sortOrder, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/vessels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          yearBuilt: form.yearBuilt ? parseInt(form.yearBuilt) : undefined,
          grossTonnage: form.grossTonnage ? parseFloat(form.grossTonnage) : undefined,
          deadweight: form.deadweight ? parseFloat(form.deadweight) : undefined,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast('Navire créé avec succès', { type: 'success' });
        setShowModal(false);
        setForm({ name: '', imoNumber: '', mmsi: '', flag: '', vesselType: '', yearBuilt: '', grossTonnage: '', deadweight: '' });
        fetchData();
      } else {
        toast(json.error || 'Erreur', { type: 'error' });
      }
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnConfig[] = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'imoNumber', label: 'IMO', sortable: true },
    { key: 'flag', label: 'Pavillon' },
    { key: 'vesselType', label: 'Type' },
    { key: 'grossTonnage', label: 'Tonnage', render: (v) => formatNumber(v as number) },
    {
      key: 'status',
      label: 'Statut',
      render: (v) => <Badge variant={v === 'active' ? 'success' : 'default'}>{v as string}</Badge>,
    },
    {
      key: 'createdAt',
      label: 'Ajouté le',
      sortable: true,
      render: (v) => formatDate(v as string),
    },
    {
      key: 'id',
      label: '',
      render: (v, row) => (
        <Link href={`/fleet/vessels/${v}`} className="text-brand-500 hover:underline">
          <ExternalLink className="h-4 w-4" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Navires" description="Gérez votre flotte de navires">
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau navire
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
        emptyMessage="Aucun navire trouvé"
      />

      <Modal open={showModal} onOpenChange={setShowModal} title="Nouveau navire" size="lg">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Nom du navire *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Numéro IMO" value={form.imoNumber} onChange={(e) => setForm({ ...form, imoNumber: e.target.value })} placeholder="IMO1234567" />
          <Input label="MMSI" value={form.mmsi} onChange={(e) => setForm({ ...form, mmsi: e.target.value })} placeholder="9 chiffres" />
          <Input label="Pavillon" value={form.flag} onChange={(e) => setForm({ ...form, flag: e.target.value })} />
          <Select label="Type de navire" value={form.vesselType} onChange={(e) => setForm({ ...form, vesselType: e.target.value })} options={[
            { label: 'Pétrolier', value: 'tanker' },
            { label: 'Porte-conteneurs', value: 'container' },
            { label: 'Vraquier', value: 'bulk' },
            { label: 'Navire de service', value: 'service' },
            { label: 'Autre', value: 'other' },
          ]} />
          <Input label="Année de construction" type="number" value={form.yearBuilt} onChange={(e) => setForm({ ...form, yearBuilt: e.target.value })} />
          <Input label="Jauge brute (GT)" type="number" value={form.grossTonnage} onChange={(e) => setForm({ ...form, grossTonnage: e.target.value })} />
          <Input label="Port en lourd (DWT)" type="number" value={form.deadweight} onChange={(e) => setForm({ ...form, deadweight: e.target.value })} />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
          <Button onClick={handleCreate} isLoading={saving}>Créer</Button>
        </div>
      </Modal>
    </div>
  );
}
