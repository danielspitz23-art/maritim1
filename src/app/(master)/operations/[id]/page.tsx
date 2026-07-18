'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loading } from '@/components/ui/loading';
import { toast } from '@/components/ui/toast';
import { formatDate, formatDateTime, formatNumber } from '@/lib/utils';
import { ChevronRight, CheckCircle, XCircle } from 'lucide-react';

const PHASES = ['DRAFT', 'TECHNICAL_REVIEW', 'GO_APPROVED', 'NOMINATION_RECEIVED', 'OPERATION_OPEN', 'PORT_COORDINATION', 'CUSTOMS_CLEARANCE', 'OPERATION_PLANNED', 'LOADING_COMPLETED', 'PORT_ENTRY', 'PRE_BUNKERING_APPROVED', 'BUNKERING_IN_PROGRESS', 'DELIVERED', 'BDN_SIGNED', 'OPERATION_CLOSED', 'INVOICED', 'ARCHIVED'];

const phaseLabels: Record<string, string> = {
  DRAFT: 'Brouillon',
  TECHNICAL_REVIEW: 'Revue technique',
  GO_APPROVED: 'GO approuvé',
  NOMINATION_RECEIVED: 'Nomination reçue',
  OPERATION_OPEN: 'Opération ouverte',
  PORT_COORDINATION: 'Coordination portuaire',
  CUSTOMS_CLEARANCE: 'Dédouanement',
  OPERATION_PLANNED: 'Opération planifiée',
  LOADING_COMPLETED: 'Chargement terminé',
  PORT_ENTRY: 'Entrée port',
  PRE_BUNKERING_APPROVED: 'Pré-bunkering approuvé',
  BUNKERING_IN_PROGRESS: 'Bunkering en cours',
  DELIVERED: 'Livré',
  BDN_SIGNED: 'BDN signé',
  OPERATION_CLOSED: 'Opération fermée',
  INVOICED: 'Facturé',
  ARCHIVED: 'Archivé',
};

export default function OperationDetailPage() {
  const params = useParams();
  const [op, setOp] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState(false);

  useEffect(() => {
    fetch(`/api/operations/${params.id}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setOp(json.data);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const advancePhase = async () => {
    if (!op) return;
    const currentIdx = PHASES.indexOf(op.phase as string);
    if (currentIdx >= PHASES.length - 1) return;

    const nextPhase = PHASES[currentIdx + 1];
    if (!nextPhase) return;

    setAdvancing(true);
    try {
      const res = await fetch(`/api/operations/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phase: nextPhase }),
      });
      const json = await res.json();
      if (json.success) {
        setOp(json.data);
        toast(`Phase avancée à "${phaseLabels[nextPhase]}"`, { type: 'success' });
      } else {
        toast(json.error || 'Erreur', { type: 'error' });
      }
    } finally {
      setAdvancing(false);
    }
  };

  if (loading) return <Loading size="lg" text="Chargement..." />;
  if (!op) return <p>Opération introuvable</p>;

  const phaseIdx = PHASES.indexOf(op.phase as string);

  return (
    <div className="space-y-6">
      <PageHeader title={`Opération ${op.operationNumber}`} description={`Créée le ${formatDate(op.createdAt as string)}`}>
        {phaseIdx < PHASES.length - 1 ? (
          <Button onClick={advancePhase} isLoading={advancing}>
            <ChevronRight className="mr-2 h-4 w-4" />
            Passer à "{phaseLabels[PHASES[phaseIdx + 1]!]}"
          </Button>
        ) : null}
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>Progression</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            {PHASES.map((p, i) => (
              <div key={p} className="flex items-center gap-1">
                <Badge variant={i < phaseIdx ? 'success' : i === phaseIdx ? 'info' : 'default'}>
                  {i <= phaseIdx ? <CheckCircle className="mr-1 h-3 w-3" /> : <XCircle className="mr-1 h-3 w-3" />}
                  {phaseLabels[p]}
                </Badge>
                {i < PHASES.length - 1 ? <ChevronRight className="h-4 w-4 text-gray-300" /> : null}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Détails</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Client</dt>
                <dd className="text-sm font-medium">{(op.client as Record<string, unknown>)?.name as string || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Navire</dt>
                <dd className="text-sm font-medium">{(op.vessel as Record<string, unknown>)?.name as string || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Produit</dt>
                <dd className="text-sm font-medium">{op.productType as string || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Quantité demandée</dt>
                <dd className="text-sm font-medium">{op.quantityRequested ? `${formatNumber(op.quantityRequested as number)} ${op.unit || 'MT'}` : '-'}</dd>
              </div>
              {op.quantityDelivered ? (
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Quantité livrée</dt>
                  <dd className="text-sm font-medium">{formatNumber(op.quantityDelivered as number)} {op.unit || 'MT'}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Point d'éclair</dt>
                <dd className="text-sm font-medium">{op.flashpoint ? `${op.flashpoint}°C` : '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Phase actuelle</dt>
                <dd className="text-sm font-medium"><Badge variant="info">{phaseLabels[op.phase as string] || op.phase as string}</Badge></dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>BDN & Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">N° BDN</dt>
                <dd className="text-sm font-medium">{op.bdnNumber as string || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Signé le</dt>
                <dd className="text-sm font-medium">{op.bdnSignedAt ? formatDateTime(op.bdnSignedAt as string) : '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Signé par</dt>
                <dd className="text-sm font-medium">{op.bdnSignedBy as string || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Checklist ISGOTT</dt>
                <dd className="text-sm font-medium">
                  {op.isgottChecklistSigned ? <Badge variant="success">Signée</Badge> : <Badge variant="warning">Non signée</Badge>}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      {op.auditTrails && (op.auditTrails as Record<string, unknown>[]).length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Historique</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(op.auditTrails as Record<string, unknown>[]).map((trail: Record<string, unknown>) => (
                <div key={trail.id as string} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div>
                    <p className="font-medium">{trail.action as string}</p>
                    <p className="text-gray-500">{trail.description as string}</p>
                  </div>
                  <div className="text-right text-xs text-gray-400">
                    <p>{trail.performedBy as string}</p>
                    <p>{formatDateTime(trail.performedAt as string)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
