import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Badge } from '@/app/components/ui/badge';
import { Switch } from '@/app/components/ui/switch';
import { useAppStore } from '@/app/hooks/useAppStore';
import { CheckCircle, XCircle, RefreshCw, Settings2, Database, Cloud, Bot } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { toast } from 'sonner';

export function IntegrationManager() {
  const { integrations, actions } = useAppStore('integrations');
  const [syncingIds, setSyncingIds] = useState<Set<string>>(new Set());
  const [selectedIntegration, setSelectedIntegration] = useState<(typeof integrations)[0] | null>(null);

  const handleSync = async (id: string) => {
    setSyncingIds(prev => new Set(prev).add(id));
    const result = await actions.syncIntegration(id);
    setSyncingIds(prev => { const next = new Set(prev); next.delete(id); return next; });
    if (result.success) toast.success('Integration synced successfully');
    else toast.error(result.error.message);
  };

  const handleToggleStatus = async (id: string) => {
    const integration = integrations.find(i => i.id === id);
    if (!integration) return;
    const newStatus = integration.status === 'connected' ? 'disconnected' : 'connected';
    const result = await actions.updateIntegration(id, { status: newStatus });
    if (result.success) toast.success(`Integration ${newStatus}`);
    else toast.error(result.error.message);
  };

  const getIntegrationIcon = (type: string) => {
    switch (type) {
      case 'azure':
        return <Bot className="w-6 h-6" />;
      case 'devops':
        return <Cloud className="w-6 h-6" />;
      default:
        return <Database className="w-6 h-6" />;
    }
  };

  const formatLastSync = (dateStr?: string) => {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000 / 60);
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    const hours = Math.floor(diff / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Integration Management</h1>
        <p className="text-muted-foreground">Configure and manage system integrations</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Connected</p>
                <p className="text-2xl">{integrations.filter(i => i.status === 'connected').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Disconnected</p>
                <p className="text-2xl">{integrations.filter(i => i.status === 'disconnected').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-lg">
                <Settings2 className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl">{integrations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <RefreshCw className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Syncing</p>
                <p className="text-2xl">0</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((integration) => (
          <Card key={integration.id} className={integration.status === 'connected' ? 'border-brand-success-mid' : 'border-border'}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-lg ${integration.status === 'connected' ? 'bg-brand-success-light' : 'bg-muted'}`}>
                    {getIntegrationIcon(integration.type)}
                  </div>
                  <div>
                    <CardTitle className="text-xl">{integration.name}</CardTitle>
                    <CardDescription className="capitalize">{integration.type} Integration</CardDescription>
                  </div>
                </div>
                <Badge variant={integration.status === 'connected' ? 'default' : 'secondary'}>
                  {integration.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Last Sync</span>
                <span className="text-sm font-medium">{formatLastSync(integration.lastSync)}</span>
              </div>

              {integration.config && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Configuration</p>
                  <div className="bg-muted p-3 rounded-lg space-y-1">
                    {Object.entries(integration.config).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-xs">
                        <span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="font-medium">{value.toString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={integration.status === 'connected'}
                    onCheckedChange={() => handleToggleStatus(integration.id)}
                  />
                  <Label className="text-sm">
                    {integration.status === 'connected' ? 'Enabled' : 'Disabled'}
                  </Label>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSync(integration.id)}
                    disabled={integration.status !== 'connected'}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Sync Now
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" onClick={() => setSelectedIntegration(integration)}>
                        <Settings2 className="w-4 h-4 mr-2" />
                        Configure
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Configure {integration.name}</DialogTitle>
                        <DialogDescription>
                          Update integration settings and credentials
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="api-key">API Key</Label>
                          <Input
                            id="api-key"
                            type="password"
                            placeholder="Enter API key"
                            defaultValue="••••••••••••••••"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="endpoint">Endpoint URL</Label>
                          <Input
                            id="endpoint"
                            placeholder="https://api.example.com"
                            defaultValue={`https://api.${integration.type}.com`}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sync-interval">Sync Interval (minutes)</Label>
                          <Input
                            id="sync-interval"
                            type="number"
                            placeholder="15"
                            defaultValue="15"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline">Cancel</Button>
                        <Button>Save Changes</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add New Integration */}
      <Card className="border-dashed">
        <CardContent className="p-8 text-center">
          <Database className="w-12 h-12 mx-auto text-brand-secondary mb-4" />
          <h3 className="text-lg font-medium mb-2">Add New Integration</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Connect additional systems to expand your dashboard capabilities
          </p>
          <Button>
            <Settings2 className="w-4 h-4 mr-2" />
            Add Integration
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}