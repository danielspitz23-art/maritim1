'use client';

import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useState } from 'react';
import { Save, Building2, Bell, Shield, Palette } from 'lucide-react';

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    companyName: '',
    email: '',
    language: 'fr',
    timezone: 'Africa/Casablanca',
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    toast('Paramètres enregistrés', { type: 'success' });
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Paramètres" description="Configuration de l'application" />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Société
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input label="Nom de la société" value={settings.companyName} onChange={(e) => setSettings({ ...settings, companyName: e.target.value })} />
            <Input label="Email de contact" type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Préférences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input label="Langue" value={settings.language} onChange={(e) => setSettings({ ...settings, language: e.target.value })} />
            <Input label="Fuseau horaire" value={settings.timezone} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })} />
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={saving}>
          <Save className="mr-2 h-4 w-4" />
          Enregistrer
        </Button>
      </div>
    </div>
  );
}
