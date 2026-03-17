import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Label } from '@/app/components/ui/label';
import { Badge } from '@/app/components/ui/badge';
import { Switch } from '@/app/components/ui/switch';
import { Button } from '@/app/components/ui/button';
import { useAppStore } from '@/app/hooks/useAppStore';
import { SUPPORTED_CURRENCIES, type CurrencyCode } from '@/app/lib/appStore';
import { toast } from 'sonner';
import {
  Settings,
  DollarSign,
  Bell,
  Palette,
  RotateCcw,
  Check,
  Globe,
} from 'lucide-react';

export function AdminSettings() {
  const { preferences, actions, reads } = useAppStore('preferences');
  const [pendingCurrency, setPendingCurrency] = useState<CurrencyCode | null>(null);

  const activeCurrency = pendingCurrency ?? preferences.currency ?? 'USD';
  const activeCurrencyConfig = SUPPORTED_CURRENCIES.find(c => c.code === activeCurrency)!;
  const savedCurrencyConfig = SUPPORTED_CURRENCIES.find(c => c.code === (preferences.currency ?? 'USD'))!;

  const handleCurrencyChange = (code: string) => {
    setPendingCurrency(code as CurrencyCode);
  };

  const handleSaveCurrency = async () => {
    if (!pendingCurrency) return;
    await actions.updatePreferences({ currency: pendingCurrency });
    toast.success(`Currency updated to ${activeCurrencyConfig.name} (${activeCurrencyConfig.code})`);
    setPendingCurrency(null);
  };

  const handleToggleNotifications = async (enabled: boolean) => {
    await actions.updatePreferences({ notificationsEnabled: enabled });
    toast.success(enabled ? 'Notifications enabled' : 'Notifications disabled');
  };

  const handleToggleEmailNotifications = async (enabled: boolean) => {
    await actions.updatePreferences({ emailNotifications: enabled });
    toast.success(enabled ? 'Email notifications enabled' : 'Email notifications disabled');
  };

  const handleToggleCompactMode = async (enabled: boolean) => {
    await actions.updatePreferences({ compactMode: enabled });
    toast.success(enabled ? 'Compact mode enabled' : 'Compact mode disabled');
  };

  const handleResetDefaults = () => {
    if (confirm('Are you sure you want to reset all preferences to defaults?')) {
      actions.updatePreferences({
        theme: 'light',
        sidebarCollapsed: false,
        defaultDashboard: 'pulse',
        notificationsEnabled: true,
        emailNotifications: true,
        compactMode: false,
        currency: 'USD',
      });
      setPendingCurrency(null);
      toast.success('Preferences reset to defaults');
    }
  };

  // Preview examples
  const previewAmounts = [1234.56, 50000, 2400000, 150];
  const formatPreview = (value: number) => {
    // Use Intl with the selected currency for preview
    const config = SUPPORTED_CURRENCIES.find(c => c.code === activeCurrency)!;
    try {
      return new Intl.NumberFormat(config.locale, {
        style: 'currency',
        currency: activeCurrency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    } catch {
      return `${config.symbol}${value.toLocaleString()}`;
    }
  };

  const formatCompactPreview = (value: number) => {
    const config = SUPPORTED_CURRENCIES.find(c => c.code === activeCurrency)!;
    const absValue = Math.abs(value);
    let suffix = '';
    let scaled = absValue;
    if (absValue >= 1_000_000) {
      scaled = absValue / 1_000_000;
      suffix = 'M';
    } else if (absValue >= 1_000) {
      scaled = absValue / 1_000;
      suffix = 'K';
    }
    return `${config.symbol}${scaled.toFixed(suffix ? 1 : 0)}${suffix}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Admin Settings</h1>
          <p className="text-muted-foreground">
            Configure application-wide preferences including currency, notifications, and display options
          </p>
        </div>
        <Button variant="outline" onClick={handleResetDefaults}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset Defaults
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Currency Settings */}
        <Card className="border-l-4 border-l-brand-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-brand-primary" />
              Currency Settings
            </CardTitle>
            <CardDescription>
              Select the display currency for all monetary values across dashboards.
              Values are automatically formatted using the selected currency's locale conventions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Currency */}
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Globe className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Current Currency</p>
                <p className="font-semibold">
                  {savedCurrencyConfig.symbol} {savedCurrencyConfig.name} ({savedCurrencyConfig.code})
                </p>
              </div>
              <Badge variant="outline" className="text-brand-success border-brand-success-mid bg-brand-success-light">
                Active
              </Badge>
            </div>

            {/* Currency Selector */}
            <div className="space-y-2">
              <Label htmlFor="currency-select">Select Currency</Label>
              <Select value={activeCurrency} onValueChange={handleCurrencyChange}>
                <SelectTrigger id="currency-select" className="w-full">
                  <SelectValue placeholder="Choose a currency" />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_CURRENCIES.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      <div className="flex items-center gap-3">
                        <span className="w-8 text-center font-mono text-sm">{currency.symbol}</span>
                        <span>{currency.name}</span>
                        <span className="text-muted-foreground text-xs">({currency.code})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Preview */}
            {pendingCurrency && (
              <div className="space-y-3">
                <Label>Preview</Label>
                <div className="p-4 border border-dashed rounded-lg space-y-2">
                  <p className="text-xs text-muted-foreground mb-3">How values will appear across dashboards:</p>
                  <div className="grid grid-cols-2 gap-3">
                    {previewAmounts.map((amount) => (
                      <div key={amount} className="flex items-center justify-between p-2 bg-muted rounded">
                        <span className="text-xs text-muted-foreground">{amount.toLocaleString()}</span>
                        <span className="text-sm font-semibold">{formatPreview(amount)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-muted-foreground mb-2">Compact format:</p>
                    <div className="flex gap-3">
                      {[50000, 2400000].map((amount) => (
                        <Badge key={amount} variant="secondary" className="text-sm">
                          {formatCompactPreview(amount)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <Button onClick={handleSaveCurrency} className="w-full">
                  <Check className="h-4 w-4 mr-2" />
                  Apply {activeCurrencyConfig.name} ({activeCurrencyConfig.code})
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-brand-warning" />
                Notification Settings
              </CardTitle>
              <CardDescription>
                Control how and when you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">Push Notifications</p>
                  <p className="text-xs text-muted-foreground">Receive in-app notifications for important events</p>
                </div>
                <Switch
                  checked={preferences.notificationsEnabled}
                  onCheckedChange={handleToggleNotifications}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">Email Notifications</p>
                  <p className="text-xs text-muted-foreground">Receive email summaries and alerts</p>
                </div>
                <Switch
                  checked={preferences.emailNotifications}
                  onCheckedChange={handleToggleEmailNotifications}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-brand-secondary" />
                Display Settings
              </CardTitle>
              <CardDescription>
                Adjust the visual appearance of the dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">Compact Mode</p>
                  <p className="text-xs text-muted-foreground">Reduce spacing and card sizes for more data density</p>
                </div>
                <Switch
                  checked={preferences.compactMode}
                  onCheckedChange={handleToggleCompactMode}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">Default Dashboard</p>
                  <p className="text-xs text-muted-foreground">The view shown after login</p>
                </div>
                <Badge variant="secondary">{preferences.defaultDashboard || 'pulse'}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Supported Currencies Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-muted-foreground" />
            Supported Currencies Reference
          </CardTitle>
          <CardDescription>
            All available currencies and their formatting conventions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {SUPPORTED_CURRENCIES.map((currency) => (
              <div
                key={currency.code}
                className={`p-3 rounded-lg border text-center transition-colors cursor-pointer ${
                  (preferences.currency ?? 'USD') === currency.code
                    ? 'bg-brand-primary-light border-brand-primary text-brand-primary'
                    : 'bg-muted hover:bg-muted/80'
                }`}
                onClick={() => handleCurrencyChange(currency.code)}
              >
                <p className="text-lg font-semibold">{currency.symbol}</p>
                <p className="text-xs text-muted-foreground">{currency.code}</p>
                <p className="text-xs truncate">{currency.name}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
