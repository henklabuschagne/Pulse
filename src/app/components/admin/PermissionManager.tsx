import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Switch } from '@/app/components/ui/switch';
import { Label } from '@/app/components/ui/label';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Users, Eye, Shield, Save, Plus, Edit2, Trash2, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { useAppStore } from '@/app/hooks/useAppStore';
import type { User, UserRole, DashboardPermissions } from '@/app/lib/appStore';

export function PermissionManager() {
  const { users, teams, actions } = useAppStore('users', 'teams');

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);
  const [isEditUserDialogOpen, setIsEditUserDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<User & { department?: string }>>({
    name: '',
    email: '',
    role: 'consultant',
    department: '',
  });

  // Pending permission edits (local until saved)
  const [pendingPermissions, setPendingPermissions] = useState<Record<string, DashboardPermissions>>({});

  const getEffectivePermissions = (user: User): DashboardPermissions => {
    return pendingPermissions[user.id] ?? user.permissions;
  };

  const handlePermissionToggle = (userId: string, permission: keyof DashboardPermissions) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    const current = getEffectivePermissions(user);
    setPendingPermissions(prev => ({
      ...prev,
      [userId]: { ...current, [permission]: !current[permission] },
    }));
  };

  const handleSavePermissions = async (userId: string) => {
    const perms = pendingPermissions[userId];
    if (!perms) return;
    const result = await actions.updateUser(userId, { permissions: perms });
    if (result.success) {
      setPendingPermissions(prev => { const next = { ...prev }; delete next[userId]; return next; });
      toast.success('Permissions updated successfully');
      setSelectedUser(null);
    } else {
      toast.error('Failed to update permissions');
    }
  };

  const getDefaultPermissions = (role: UserRole): DashboardPermissions => {
    const full = role === 'admin' || role === 'team-lead' || role === 'specialist';
    return {
      pulse: true,
      billing: role === 'admin',
      import: role === 'admin' || role === 'team-lead',
      support: full,
      implementation: full,
      clientManagement: full,
      product: full,
      qualityControl: full,
      meetings: true,
      tasks: full,
      sales: role === 'admin',
      marketing: role === 'admin',
      businessDev: role === 'admin',
    };
  };

  const handleAddUser = async () => {
    if (!formData.name || !formData.email || !formData.role) {
      toast.error('Please fill in all required fields');
      return;
    }

    const result = await actions.createUser({
      name: formData.name,
      email: formData.email,
      role: formData.role as UserRole,
      teamId: formData.teamId,
      department: formData.department,
      permissions: getDefaultPermissions(formData.role as UserRole),
      lastLogin: new Date().toISOString(),
    });

    if (result.success) {
      setIsAddUserDialogOpen(false);
      setFormData({ name: '', email: '', role: 'consultant', department: '' });
      toast.success('User added successfully');
    } else {
      toast.error('Failed to add user');
    }
  };

  const handleEditUser = (user: User) => {
    setFormData({ ...user });
    setIsEditUserDialogOpen(true);
  };

  const handleUpdateUser = async () => {
    if (!formData.name || !formData.email || !formData.role || !formData.id) {
      toast.error('Please fill in all required fields');
      return;
    }

    const result = await actions.updateUser(formData.id, {
      name: formData.name,
      email: formData.email,
      role: formData.role as UserRole,
      department: formData.department,
      teamId: formData.teamId,
    });

    if (result.success) {
      setIsEditUserDialogOpen(false);
      setFormData({ name: '', email: '', role: 'consultant', department: '' });
      toast.success('User updated successfully');
    } else {
      toast.error('Failed to update user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      const result = await actions.deleteUser(userId);
      if (result.success) {
        toast.success('User deleted successfully');
      } else {
        toast.error('Failed to delete user');
      }
    }
  };

  const dashboardOptions: { key: keyof DashboardPermissions; label: string; description: string }[] = [
    { key: 'pulse', label: 'Pulse Overview', description: 'View overall business metrics' },
    { key: 'support', label: 'Support', description: 'Access support tickets and analytics' },
    { key: 'implementation', label: 'Implementation', description: 'View project and implementation data' },
    { key: 'clientManagement', label: 'Client Management', description: 'Access client information and CRM' },
    { key: 'product', label: 'Product', description: 'View product builds and DevOps metrics' },
    { key: 'qualityControl', label: 'Quality Control', description: 'Access quality metrics and reports' },
    { key: 'meetings', label: 'Meetings & Notes', description: 'Manage meetings and notes' },
    { key: 'tasks', label: 'Task Manager', description: 'Access and manage tasks' },
    { key: 'sales', label: 'Sales', description: 'Sales pipeline and deal management' },
    { key: 'marketing', label: 'Marketing', description: 'Marketing campaigns and metrics' },
    { key: 'businessDev', label: 'Business Development', description: 'Business development opportunities' },
    { key: 'billing', label: 'Billing', description: 'Billing overview and invoices' },
    { key: 'import', label: 'Data Import', description: 'Import data from external systems' },
  ];

  const getRoleBadgeVariant = (role: string) => {
    if (role === 'admin') return 'default';
    if (role === 'team-lead') return 'secondary';
    if (role === 'specialist') return 'secondary';
    return 'outline';
  };

  const getRoleIcon = (role: string) => {
    if (role === 'admin') return <Shield className="w-4 h-4" />;
    if (role === 'team-lead') return <UserCog className="w-4 h-4" />;
    if (role === 'specialist') return <Users className="w-4 h-4" />;
    return <Eye className="w-4 h-4" />;
  };

  const getRoleLabel = (role: string) => {
    if (role === 'team-lead') return 'Team Lead';
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Permission Management</h1>
          <p className="text-muted-foreground">Configure granular access control for users</p>
        </div>
        <Button onClick={() => setIsAddUserDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Admins</p>
                <p className="text-2xl font-bold">{users.filter(u => u.role === 'admin').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-100 rounded-lg">
                <UserCog className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Team Leads</p>
                <p className="text-2xl font-bold">{users.filter(u => u.role === 'team-lead').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Specialists</p>
                <p className="text-2xl font-bold">{users.filter(u => u.role === 'specialist').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User List */}
      <Card>
        <CardHeader>
          <CardTitle>User Access Control</CardTitle>
          <CardDescription>Manage user roles and dashboard permissions</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Team</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getRoleBadgeVariant(user.role)} className="gap-1">
                      {getRoleIcon(user.role)}
                      {getRoleLabel(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {user.teamId ? (
                      <Badge variant="outline" className="bg-muted">
                        {teams.find(t => t.id === user.teamId)?.name || user.teamId}
                      </Badge>
                    ) : (
                      <span className="text-brand-secondary text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell>{user.department || '-'}</TableCell>
                  <TableCell>{formatDate(user.lastLogin)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedUser(selectedUser?.id === user.id ? null : user)}
                      >
                        {selectedUser?.id === user.id ? 'Close' : 'Permissions'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditUser(user)}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Permission Editor */}
      {selectedUser && selectedUser.role !== 'admin' && (() => {
        const effectivePerms = getEffectivePermissions(selectedUser);
        return (
          <Card className="border-blue-200 bg-blue-50/30">
            <CardHeader>
              <CardTitle>Dashboard Permissions for {selectedUser.name}</CardTitle>
              <CardDescription>
                {selectedUser.role === 'specialist' || selectedUser.role === 'team-lead'
                  ? 'Full access to all dashboards by default'
                  : 'Configure which dashboards this consultant can access'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {dashboardOptions.map((option) => {
                const isEnabled = effectivePerms[option.key] ?? false;
                const isDisabled = selectedUser.role === 'specialist' || selectedUser.role === 'team-lead';

                return (
                  <div key={option.key} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <Label htmlFor={`perm-${selectedUser.id}-${option.key}`} className="text-base font-medium cursor-pointer">
                          {option.label}
                        </Label>
                        {isEnabled && !isDisabled && (
                          <Badge variant="outline" className="text-xs">Enabled</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{option.description}</p>
                    </div>
                    <Switch
                      id={`perm-${selectedUser.id}-${option.key}`}
                      checked={isEnabled}
                      onCheckedChange={() => handlePermissionToggle(selectedUser.id, option.key)}
                      disabled={isDisabled}
                    />
                  </div>
                );
              })}

              {selectedUser.role === 'consultant' && (
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => { setSelectedUser(null); setPendingPermissions(prev => { const next = { ...prev }; delete next[selectedUser.id]; return next; }); }}>
                    Cancel
                  </Button>
                  <Button onClick={() => handleSavePermissions(selectedUser.id)}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Permissions
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })()}

      {/* Add User Dialog */}
      <Dialog open={isAddUserDialogOpen} onOpenChange={setIsAddUserDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>Create a new user and assign role and permissions</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="user-name">Name</Label>
              <Input
                id="user-name"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                placeholder="john@company.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-role">Role</Label>
              <Select value={formData.role} onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="team-lead">Team Lead</SelectItem>
                  <SelectItem value="specialist">Specialist</SelectItem>
                  <SelectItem value="consultant">Consultant</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.role === 'team-lead' && (
              <div className="space-y-2">
                <Label htmlFor="user-team">Team</Label>
                <Select value={formData.teamId} onValueChange={(value) => setFormData({ ...formData, teamId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map(team => (
                      <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="user-department">Department</Label>
              <Input
                id="user-department"
                placeholder="Operations"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddUserDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddUser}>Add User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditUserDialogOpen} onOpenChange={setIsEditUserDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user information and role</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-user-name">Name</Label>
              <Input
                id="edit-user-name"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-user-email">Email</Label>
              <Input
                id="edit-user-email"
                type="email"
                placeholder="john@company.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-user-role">Role</Label>
              <Select value={formData.role} onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="team-lead">Team Lead</SelectItem>
                  <SelectItem value="specialist">Specialist</SelectItem>
                  <SelectItem value="consultant">Consultant</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.role === 'team-lead' && (
              <div className="space-y-2">
                <Label htmlFor="edit-user-team">Team</Label>
                <Select value={formData.teamId} onValueChange={(value) => setFormData({ ...formData, teamId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map(team => (
                      <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="edit-user-department">Department</Label>
              <Input
                id="edit-user-department"
                placeholder="Operations"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditUserDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateUser}>Update User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}