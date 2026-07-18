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

export default function CrewPage() {
  const [data, setData] = useState<PaginatedResult<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', position: '', rank: '', certificateNumber: '' });

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '20', search });
    const res = await fetch(`/api/crew?${params}`);
    const json = await res.json();
    if (json.success) setData(json.data);
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/crew', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        toast('Membre ajouté', { type: 'success' });
        setShowModal(false);
        setForm({ firstName: '', lastName: '', position: '', rank: '', certificateNumber: '' });
        fetchData();
      } else {
        toast(json.error || 'Erreur', { type: 'error' });
      }
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnConfig[] = [
    { key: 'firstName', label: 'Prénom', sortable: true },
    { key: 'lastName', label: 'Nom', sortable: true },
    { key: 'position', label: 'Poste' },
    { key: 'rank', label: 'Grade' },
    { key: 'certificateNumber', label: 'Certificat' },
    {
      key: 'certificateExpiry',
      label: 'Exp. certificat',
      render: (v) => v ? formatDate(v as string) : '-',
    },
    {
      key: 'medicalExpiry',
      label: 'Exp. médical',
      render: (v) => v ? formatDate(v as string) : '-',
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Actif' : 'Inactif'}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Équipage" description="Gestion des membres d'équipage">
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter un membre
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={data?.data || []} pagination={data?.meta} isLoading={loading} onSearch={setSearch} onPaginationChange={(p) => setPage(p.page || 1)} emptyMessage="Aucun membre" />

      <Modal open={showModal} onOpenChange={setShowModal} title="Ajouter un membre d'équipage">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Prénom *" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          <Input label="Nom *" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          <Input label="Poste" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
          <Input label="Grade" value={form.rank} onChange={(e) => setForm({ ...form, rank: e.target.value })} />
          <Input label="Numéro de certificat" value={form.certificateNumber} onChange={(e) => setForm({ ...form, certificateNumber: e.target.value })} />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
          <Button onClick={handleCreate} isLoading={saving}>Ajouter</Button>
        </div>
      </Modal>
    </div>
  );
}
