'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/toast';
import { Plus } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { ColumnConfig, PaginatedResult } from '@/types';

export default function ClientsPage() {
  const [data, setData] = useState<PaginatedResult<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', contactPerson: '', contactEmail: '' });

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '20', search });
    const res = await fetch(`/api/clients?${params}`);
    const json = await res.json();
    if (json.success) setData(json.data);
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        toast('Client créé', { type: 'success' });
        setShowModal(false);
        setForm({ name: '', email: '', phone: '', contactPerson: '', contactEmail: '' });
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
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Téléphone' },
    { key: 'contactPerson', label: 'Contact' },
    {
      key: 'isActive',
      label: 'Statut',
      render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Actif' : 'Inactif'}</Badge>,
    },
    {
      key: '_count',
      label: 'Opérations',
      render: (v) => String((v as Record<string, number>)?.operations || 0),
    },
    { key: 'createdAt', label: 'Créé le', render: (v) => formatDate(v as string) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Clients" description="Gestion des clients">
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau client
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={data?.data || []} pagination={data?.meta} isLoading={loading} onSearch={setSearch} onPaginationChange={(p) => setPage(p.page || 1)} emptyMessage="Aucun client" />

      <Modal open={showModal} onOpenChange={setShowModal} title="Nouveau client">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Nom *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Personne contact" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
          <Input label="Email contact" type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
          <Button onClick={handleCreate} isLoading={saving}>Créer</Button>
        </div>
      </Modal>
    </div>
  );
}
