import type { User, UserRole } from '@/app/lib/appStore';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Shield, Users, Eye, UserCog } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  const [isRoleSelection, setIsRoleSelection] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelect = (role: UserRole) => {
    const users: Record<UserRole, User> = {
      admin: {
        id: '1',
        name: 'Admin User',
        email: 'admin@company.com',
        role: 'admin',
        permissions: {
          pulse: true,
          billing: true,
          import: true,
          support: true,
          implementation: true,
          clientManagement: true,
          product: true,
          qualityControl: true,
          meetings: true,
          tasks: true,
          sales: true,
          marketing: true,
          businessDev: true,
        },
        createdAt: new Date().toISOString(),
      },
      'team-lead': {
        id: '2',
        name: 'Team Lead User',
        email: 'teamlead@company.com',
        role: 'team-lead',
        teamId: 'support',
        permissions: {
          pulse: true,
          billing: false,
          import: false,
          support: true,
          implementation: true,
          clientManagement: true,
          product: true,
          qualityControl: true,
          meetings: true,
          tasks: true,
          sales: false,
          marketing: false,
          businessDev: false,
        },
        createdAt: new Date().toISOString(),
      },
      specialist: {
        id: '3',
        name: 'Specialist User',
        email: 'specialist@company.com',
        role: 'specialist',
        permissions: {
          pulse: true,
          billing: false,
          import: false,
          support: true,
          implementation: true,
          clientManagement: true,
          product: true,
          qualityControl: true,
          meetings: true,
          tasks: true,
          sales: false,
          marketing: false,
          businessDev: false,
        },
        createdAt: new Date().toISOString(),
      },
      consultant: {
        id: '4',
        name: 'Consultant User',
        email: 'consultant@company.com',
        role: 'consultant',
        permissions: {
          pulse: true,
          billing: false,
          import: false,
          support: true,
          implementation: false,
          clientManagement: true,
          product: false,
          qualityControl: false,
          meetings: true,
          tasks: false,
          sales: false,
          marketing: false,
          businessDev: false,
        },
        createdAt: new Date().toISOString(),
      },
    };

    onLogin(users[role]);
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // In mock mode, try to match email to a role
      const roleMap: Record<string, UserRole> = {
        'admin@company.com': 'admin',
        'sarah@company.com': 'admin',
        'teamlead@company.com': 'team-lead',
        'michael@company.com': 'team-lead',
        'specialist@company.com': 'specialist',
        'david@company.com': 'specialist',
        'consultant@company.com': 'consultant',
        'chris@company.com': 'consultant',
      };
      
      const role = roleMap[email];
      if (role) {
        handleRoleSelect(role);
        toast.success('Login successful!');
      } else {
        toast.error('Invalid credentials. Try admin@company.com');
      }
    } catch (error) {
      toast.error('An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  if (isRoleSelection) {
    // Mockup Mode - Role Selection
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-primary-light to-brand-secondary-light p-4">
        <div className="max-w-5xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-4xl mb-4">Business Pulse Dashboard</h1>
            <p className="text-muted-foreground">Select your role to continue (MVP Mode)</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-4"
              onClick={() => setIsRoleSelection(false)}
            >
              Switch to Email Login
            </Button>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-brand-primary" onClick={() => handleRoleSelect('admin')}>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 w-16 h-16 bg-brand-primary-light rounded-full flex items-center justify-center">
                  <Shield className="w-8 h-8 text-brand-primary" />
                </div>
                <CardTitle>Administrator</CardTitle>
                <CardDescription>Full system access</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Manage teams</li>
                  <li>• Configure permissions</li>
                  <li>• Access all dashboards</li>
                  <li>• System administration</li>
                </ul>
                <Button className="w-full mt-6" onClick={() => handleRoleSelect('admin')}>
                  Login as Admin
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-brand-secondary" onClick={() => handleRoleSelect('team-lead')}>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 w-16 h-16 bg-brand-secondary-light rounded-full flex items-center justify-center">
                  <UserCog className="w-8 h-8 text-brand-secondary" />
                </div>
                <CardTitle>Team Lead</CardTitle>
                <CardDescription>Team management</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Manage team members</li>
                  <li>• View team analytics</li>
                  <li>• Assign tasks</li>
                  <li>• Team reporting</li>
                </ul>
                <Button className="w-full mt-6 bg-brand-secondary hover:bg-brand-primary" onClick={() => handleRoleSelect('team-lead')}>
                  Login as Team Lead
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Real Login Mode
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-primary-light to-brand-secondary-light p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <h1 className="text-3xl mb-2">Business Pulse Dashboard</h1>
          <CardDescription>Sign in to your account</CardDescription>
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-4"
            onClick={() => setIsRoleSelection(true)}
          >
            Switch to Role Selection (MVP)
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="user@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-brand-primary-light rounded-lg border border-brand-secondary">
            <p className="text-sm font-medium text-brand-main mb-2">Test Credentials (MVP Mode):</p>
            <div className="text-xs text-brand-primary space-y-1">
              <p>Admin: admin@company.com / admin123</p>
              <p>Team Lead: michael@company.com / teamlead123</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}