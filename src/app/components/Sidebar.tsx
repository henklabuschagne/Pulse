import type { User } from '@/app/lib/appStore';
import { cn } from '@/app/components/ui/utils';
import { 
  LayoutDashboard, 
  Headphones, 
  Briefcase, 
  Users, 
  Code, 
  CheckCircle2, 
  Settings, 
  LogOut,
  Activity,
  Calendar,
  TrendingUp,
  Megaphone,
  Rocket,
  BarChart3,
  DollarSign,
  Upload,
  Network
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';

interface SidebarProps {
  user: User;
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
}

export function Sidebar({ user, activeView, onViewChange, onLogout }: SidebarProps) {
  // Dashboard menu items
  const dashboardItems = [
    { id: 'pulse', label: 'Pulse Overview', icon: Activity, badge: null, permission: 'pulse' },
    { id: 'billing', label: 'Billing Overview', icon: DollarSign, badge: null, permission: 'billing' },
    { id: 'support', label: 'Support', icon: Headphones, badge: '5', permission: 'support' },
    { id: 'implementation', label: 'Implementation', icon: Briefcase, badge: null, permission: 'implementation' },
    { id: 'clients', label: 'Client Management', icon: Users, badge: null, permission: 'clientManagement' },
    { id: 'product', label: 'Product', icon: Code, badge: null, permission: 'product' },
    { id: 'quality', label: 'Quality Control', icon: CheckCircle2, badge: null, permission: 'qualityControl' },
    { id: 'sales', label: 'Sales', icon: TrendingUp, badge: null, permission: 'sales' },
    { id: 'marketing', label: 'Marketing', icon: Megaphone, badge: null, permission: 'marketing' },
    { id: 'businessdev', label: 'Business Development', icon: Rocket, badge: null, permission: 'businessDev' },
  ];

  // Collaboration menu items
  const collaborationItems = [
    { id: 'meetings', label: 'Meetings & Notes', icon: Calendar, badge: null, permission: 'meetings' },
    { id: 'tasks', label: 'Task Manager', icon: CheckCircle2, badge: null, permission: 'tasks' },
  ];

  // Data management menu items
  const dataManagementItems = [
    { id: 'import', label: 'Import Data', icon: Upload, badge: null, permission: 'import' },
  ];

  const adminItems = [
    { id: 'business-insights', label: 'Business Insights', icon: Network },
    { id: 'director', label: 'Director Insights', icon: BarChart3 },
    { id: 'team', label: 'Team Management', icon: Users },
    { id: 'integrations', label: 'Integrations', icon: Settings },
    { id: 'permissions', label: 'Permissions', icon: LayoutDashboard },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const hasAccess = (permission: string) => {
    if (user.role === 'admin') return true;
    if (user.role === 'team-lead') return true;
    if (user.role === 'specialist') return true;
    return user.permissions?.[permission as keyof typeof user.permissions] ?? false;
  };

  return (
    <div className="w-64 bg-white h-screen flex flex-col border-r border-border">
      <div className="p-6 border-b border-border">
        <h1 className="text-xl mb-1 text-brand-main font-semibold">Pulse Dashboard</h1>
        <p className="text-sm text-muted-foreground">{user.name}</p>
        <Badge className="mt-2" variant={
          user.role === 'admin' ? 'default' : 
          user.role === 'team-lead' ? 'secondary' : 
          user.role === 'specialist' ? 'secondary' : 
          'outline'
        }>
          {user.role === 'team-lead' ? 'Team Lead' : user.role.charAt(0).toUpperCase() + user.role.slice(1)}
        </Badge>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        {/* Dashboards Section */}
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground px-4 py-2 uppercase tracking-wider font-medium">Dashboards</p>
          {dashboardItems.map((item) => {
            const Icon = item.icon;
            const allowed = hasAccess(item.permission);
            
            if (!allowed) return null;

            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors text-sm',
                  activeView === item.id
                    ? 'bg-brand-primary-light text-brand-primary font-medium'
                    : 'text-foreground/80 hover:bg-muted hover:text-foreground'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn(
                    "w-5 h-5",
                    activeView === item.id ? "text-brand-primary" : "text-muted-foreground"
                  )} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <Badge variant="destructive" className="ml-2">
                    {item.badge}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>

        {/* Collaboration Section */}
        {collaborationItems.some(item => hasAccess(item.permission)) && (
          <>
            <div className="my-4 border-t border-border" />
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground px-4 py-2 uppercase tracking-wider font-medium">Collaboration</p>
              {collaborationItems.map((item) => {
                const Icon = item.icon;
                const allowed = hasAccess(item.permission);
                
                if (!allowed) return null;

                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={cn(
                      'w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors text-sm',
                      activeView === item.id
                        ? 'bg-brand-primary-light text-brand-primary font-medium'
                        : 'text-foreground/80 hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={cn(
                        "w-5 h-5",
                        activeView === item.id ? "text-brand-primary" : "text-muted-foreground"
                      )} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <Badge variant="destructive" className="ml-2">
                        {item.badge}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Data Management Section */}
        {dataManagementItems.some(item => hasAccess(item.permission)) && (
          <>
            <div className="my-4 border-t border-border" />
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground px-4 py-2 uppercase tracking-wider font-medium">Data Management</p>
              {dataManagementItems.map((item) => {
                const Icon = item.icon;
                const allowed = hasAccess(item.permission);
                
                if (!allowed) return null;

                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={cn(
                      'w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors text-sm',
                      activeView === item.id
                        ? 'bg-brand-primary-light text-brand-primary font-medium'
                        : 'text-foreground/80 hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={cn(
                        "w-5 h-5",
                        activeView === item.id ? "text-brand-primary" : "text-muted-foreground"
                      )} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <Badge variant="destructive" className="ml-2">
                        {item.badge}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {user.role === 'admin' && (
          <>
            <div className="my-4 border-t border-border" />
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground px-4 py-2 uppercase tracking-wider font-medium">Administration</p>
              {adminItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors text-sm',
                      activeView === item.id
                        ? 'bg-brand-primary-light text-brand-primary font-medium'
                        : 'text-foreground/80 hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <Icon className={cn(
                      "w-5 h-5",
                      activeView === item.id ? "text-brand-primary" : "text-muted-foreground"
                    )} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </nav>

      <div className="p-4 border-t border-border">
        <Button 
          variant="ghost" 
          className="w-full justify-start text-foreground/80 hover:text-foreground hover:bg-muted"
          onClick={onLogout}
        >
          <LogOut className="w-5 h-5 mr-3 text-muted-foreground" />
          Logout
        </Button>
      </div>
    </div>
  );
}