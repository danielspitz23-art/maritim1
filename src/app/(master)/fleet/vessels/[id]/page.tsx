'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { formatDate, formatNumber } from '@/lib/utils';
import { Ship, Anchor, Ruler, Weight, Calendar, Flag } from 'lucide-react';

export default function VesselDetailPage() {
  const params = useParams();
  const [vessel, setVessel] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/vessels/${params.id}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setVessel(json.data);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <Loading size="lg" text="Chargement..." />;
  if (!vessel) return <p>Navire introuvable</p>;

  const infoItems = [
    { label: 'Nom', value: vessel.name as string, icon: <Ship className="h-4 w-4" /> },
    { label: 'Numéro IMO', value: (vessel.imoNumber as string) || '-', icon: <Anchor className="h-4 w-4" /> },
    { label: 'MMSI', value: (vessel.mmsi as string) || '-', icon: <Flag className="h-4 w-4" /> },
    { label: 'Pavillon', value: (vessel.flag as string) || '-', icon: <Flag className="h-4 w-4" /> },
    { label: 'Type', value: (vessel.vesselType as string) || '-' },
    { label: 'Année de construction', value: vessel.yearBuilt ? String(vessel.yearBuilt) : '-', icon: <Calendar className="h-4 w-4" /> },
    { label: 'Jauge brute', value: formatNumber(vessel.grossTonnage as number), icon: <Weight className="h-4 w-4" /> },
    { label: 'Jauge nette', value: formatNumber(vessel.netTonnage as number), icon: <Weight className="h-4 w-4" /> },
    { label: 'Port en lourd', value: formatNumber(vessel.deadweight as number), icon: <Weight className="h-4 w-4" /> },
    { label: 'Longueur', value: vessel.lengthOverall ? `${formatNumber(vessel.lengthOverall as number)} m` : '-', icon: <Ruler className="h-4 w-4" /> },
    { label: 'Largeur', value: vessel.beam ? `${formatNumber(vessel.beam as number)} m` : '-', icon: <Ruler className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={vessel.name as string} description={`IMO: ${vessel.imoNumber || 'N/A'}`}>
        <Badge variant={vessel.status === 'active' ? 'success' : 'default'} size="md">
          {vessel.status as string}
        </Badge>
      </PageHeader>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Informations générales</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              {infoItems.map((item) => (
                <div key={item.label} className="flex justify-between">
                  <dt className="flex items-center gap-2 text-sm text-gray-500">
                    {item.icon}
                    {item.label}
                  </dt>
                  <dd className="text-sm font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Certificats</CardTitle>
            </CardHeader>
            <CardContent>
              {((vessel._count as Record<string, number>)?.certificates || 0) === 0 ? (
                <p className="text-sm text-gray-500">Aucun certificat</p>
              ) : (
                <p className="text-sm">{vessel._count as Record<string, number>?.certificates} certificat(s)</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Opérations</CardTitle>
            </CardHeader>
            <CardContent>
              {((vessel._count as Record<string, number>)?.operations || 0) === 0 ? (
                <p className="text-sm text-gray-500">Aucune opération</p>
              ) : (
                <p className="text-sm">{vessel._count as Record<string, number>?.operations} opération(s)</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
