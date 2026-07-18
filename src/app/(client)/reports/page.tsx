'use client';

import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText } from 'lucide-react';

export default function ClientReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Mes rapports" description="Consultez et téléchargez vos rapports" />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Rapport d'opérations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500">Historique complet des opérations de bunkering</p>
            <Button variant="outline" className="mt-4 w-full">
              <Download className="mr-2 h-4 w-4" />
              Télécharger
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Rapport certificats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500">État des certificats et échéances</p>
            <Button variant="outline" className="mt-4 w-full">
              <Download className="mr-2 h-4 w-4" />
              Télécharger
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
