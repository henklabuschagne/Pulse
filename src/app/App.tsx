import { useAppStore } from '@/app/hooks/useAppStore';
import { DirectorInsights } from '@/app/components/admin/DirectorInsights';
import { BusinessInsights } from '@/app/components/admin/BusinessInsights';
import { BillingOverview } from '@/app/components/billing/BillingOverview';
import { useState } from 'react';
import { AuthScreen } from '@/app/components/AuthScreen';
import { Sidebar } from '@/app/components/Sidebar';
import { PulseDashboard } from '@/app/components/dashboards/PulseDashboard';
import { SupportDashboard } from '@/app/components/dashboards/SupportDashboard';
import { ImplementationDashboard } from '@/app/components/dashboards/ImplementationDashboard';
import { ClientDashboard } from '@/app/components/dashboards/ClientDashboard';
import { ProductDashboard } from '@/app/components/dashboards/ProductDashboard';
import { QualityControlDashboard } from '@/app/components/dashboards/QualityControlDashboard';
import { MeetingsDashboard } from '@/app/components/dashboards/MeetingsDashboard';
import { TaskManager } from '@/app/components/notes/TaskManager';
import { SalesDashboard } from '@/app/components/dashboards/SalesDashboard';
import { MarketingDashboard } from '@/app/components/dashboards/MarketingDashboard';
import { BusinessDevDashboard } from '@/app/components/dashboards/BusinessDevDashboard';
import { IntegrationManager } from '@/app/components/admin/IntegrationManager';
import { PermissionManager } from '@/app/components/admin/PermissionManager';
import { AdminSettings } from '@/app/components/admin/AdminSettings';
import { TeamManagement } from '@/app/components/admin/TeamManagement';
import { ImportManager } from '@/app/components/import/ImportManager';
import { DevApiPanel } from '@/app/components/DevApiPanel';
import { Toaster } from '@/app/components/ui/sonner';
import type { User } from '@/app/lib/appStore';

export default function App() {
  // Subscribe to auth slice for reactive user state
  const { currentUser, actions } = useAppStore('auth');
  const [activeView, setActiveView] = useState('pulse');

  const handleLogin = (loggedInUser: User) => {
    // Use loginByRole which sets the full currentUser in the store
    actions.loginByRole(loggedInUser.role);
    setActiveView('pulse');
  };

  const handleLogout = () => {
    actions.logout();
    setActiveView('pulse');
  };

  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  // Pass store user directly — it matches the User type from appStore
  const user: User = currentUser;

  const renderView = () => {
    switch (activeView) {
      case 'pulse':
        return <PulseDashboard />;
      case 'support':
        return <SupportDashboard />;
      case 'implementation':
        return <ImplementationDashboard />;
      case 'clients':
        return <ClientDashboard />;
      case 'product':
        return <ProductDashboard />;
      case 'quality':
        return <QualityControlDashboard />;
      case 'meetings':
        return <MeetingsDashboard />;
      case 'tasks':
        return <TaskManager />;
      case 'integrations':
        return <IntegrationManager />;
      case 'permissions':
        return <PermissionManager />;
      case 'team':
        return <TeamManagement />;
      case 'director':
        return <DirectorInsights />;
      case 'business-insights':
        return <BusinessInsights />;
      case 'sales':
        return <SalesDashboard />;
      case 'marketing':
        return <MarketingDashboard />;
      case 'businessdev':
        return <BusinessDevDashboard />;
      case 'billing':
        return <BillingOverview />;
      case 'import':
        return <ImportManager />;
      case 'settings':
        return <AdminSettings />;
      default:
        return <PulseDashboard />;
    }
  };

  return (
    <>
      <div className="flex h-screen bg-background">
        <Sidebar
          user={user}
          activeView={activeView}
          onViewChange={setActiveView}
          onLogout={handleLogout}
        />
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            {renderView()}
          </div>
        </main>
      </div>
      <Toaster />
      <DevApiPanel />
    </>
  );
}