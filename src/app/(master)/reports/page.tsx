'use client';

import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Download, FileSpreadsheet } from 'lucide-react';

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Rapports" description="Générez et exportez des rapports" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Rapport d'activité
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500">Synthèse des opérations par période</p>
            <Button variant="outline" className="mt-4 w-full">
              <Download className="mr-2 h-4 w-4" />
              Générer
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Rapport financier
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500">Chiffre d'affaires et facturation</p>
            <Button variant="outline" className="mt-4 w-full">
              <Download className="mr-2 h-4 w-4" />
              Générer
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Rapport HSE
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500">Incidents, barrières et conformité</p>
            <Button variant="outline" className="mt-4 w-full">
              <Download className="mr-2 h-4 w-4" />
              Générer
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
