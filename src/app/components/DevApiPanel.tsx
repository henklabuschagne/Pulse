import { useState } from 'react';
import { useAppStore } from '@/app/hooks/useAppStore';
import { apiConfig } from '@/app/lib/api';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Switch } from '@/app/components/ui/switch';
import { Label } from '@/app/components/ui/label';
import { Settings, RotateCcw, Wifi, WifiOff, Clock, AlertTriangle, Database, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function DevApiPanel() {
  const { actions } = useAppStore();
  const [isOpen, setIsOpen] = useState(false);
  const [latencyEnabled, setLatencyEnabled] = useState(apiConfig.simulateLatency);
  const [errorRate, setErrorRate] = useState(apiConfig.errorRate);

  const handleToggleLatency = () => {
    const next = !latencyEnabled;
    setLatencyEnabled(next);
    apiConfig.simulateLatency = next;
    toast.success(next ? 'Latency simulation enabled' : 'Latency simulation disabled');
  };

  const handleSetErrorRate = (rate: number) => {
    setErrorRate(rate);
    apiConfig.errorRate = rate;
    toast.success(`Error rate set to ${Math.round(rate * 100)}%`);
  };

  const handleResetData = () => {
    if (confirm('This will reset ALL data to defaults and reload. Continue?')) {
      actions.resetToDefaults();
      toast.success('All data reset to defaults');
      setTimeout(() => window.location.reload(), 500);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 p-3 bg-brand-main text-white rounded-full shadow-lg hover:bg-brand-main-light transition-colors"
        title="Developer API Panel"
      >
        <Settings className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80">
      <Card className="shadow-2xl border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Dev API Panel
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="h-6 w-6 p-0">
              x
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* API Mode */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {apiConfig.useRealApi ? <Wifi className="w-4 h-4 text-green-500" /> : <WifiOff className="w-4 h-4 text-amber-500" />}
              <span className="text-sm">API Mode</span>
            </div>
            <Badge variant={apiConfig.useRealApi ? 'default' : 'secondary'}>
              {apiConfig.useRealApi ? 'Real' : 'Mock'}
            </Badge>
          </div>

          {/* Latency Simulation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <Label className="text-sm cursor-pointer" htmlFor="latency-toggle">Simulate Latency</Label>
            </div>
            <Switch id="latency-toggle" checked={latencyEnabled} onCheckedChange={handleToggleLatency} />
          </div>

          {/* Error Rate */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <span className="text-sm">Error Rate: {Math.round(errorRate * 100)}%</span>
            </div>
            <div className="flex gap-1">
              {[0, 0.05, 0.1, 0.2, 0.5].map(rate => (
                <Button
                  key={rate}
                  variant={errorRate === rate ? 'default' : 'outline'}
                  size="sm"
                  className="h-7 text-xs flex-1"
                  onClick={() => handleSetErrorRate(rate)}
                >
                  {Math.round(rate * 100)}%
                </Button>
              ))}
            </div>
          </div>

          {/* Data Persistence */}
          <div className="border-t pt-3 space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <Database className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-medium">Data Persistence</span>
            </div>
            <p className="text-xs text-muted-foreground">
              All state is persisted to localStorage. Changes survive page reloads.
            </p>
            <Button
              variant="destructive"
              size="sm"
              className="w-full"
              onClick={handleResetData}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Reset All Data to Defaults
            </Button>
          </div>

          {/* Latency Range */}
          {latencyEnabled && (
            <div className="text-xs text-muted-foreground border-t pt-2">
              Latency range: {apiConfig.minLatency}ms - {apiConfig.maxLatency}ms
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}