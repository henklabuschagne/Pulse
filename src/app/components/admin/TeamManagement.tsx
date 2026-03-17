import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Badge } from '@/app/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Palette, Users, Edit2, Save, X, Plus, Trash2, UserPlus, UserMinus } from 'lucide-react';
import { toast } from 'sonner';
import { Textarea } from '@/app/components/ui/textarea';
import { useAppStore } from '@/app/hooks/useAppStore';
import type { TeamConfig, TeamMember } from '@/app/lib/appStore';
import { IconPicker, getIconComponent } from './IconPicker';

export function TeamManagement() {
  const { teams, teamMembers, actions } = useAppStore('teams', 'teamMembers');

  const [editingTeam, setEditingTeam] = useState<string | null>(null);
  const [editedColor, setEditedColor] = useState<string>('');
  const [isAddTeamDialogOpen, setIsAddTeamDialogOpen] = useState(false);
  const [isEditTeamDialogOpen, setIsEditTeamDialogOpen] = useState(false);
  const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
  const [currentTeam, setCurrentTeam] = useState<TeamConfig | null>(null);
  const [formData, setFormData] = useState<Partial<TeamConfig>>({
    name: '',
    color: '#3B82F6',
    description: '',
    icon: 'Users',
  });

  const handleEditColor = (teamId: string, currentColor: string) => {
    setEditingTeam(teamId);
    setEditedColor(currentColor);
  };

  const handleSaveColor = async (teamId: string) => {
    const result = await actions.updateTeam(teamId, { color: editedColor });
    setEditingTeam(null);
    if (result.success) {
      toast.success('Team color updated');
    } else {
      toast.error('Failed to update team color');
    }
  };

  const handleCancelEdit = () => {
    setEditingTeam(null);
    setEditedColor('');
  };

  const handleAddTeam = async () => {
    if (!formData.name || !formData.color || !formData.description) {
      toast.error('Please fill in all fields');
      return;
    }

    const color = formData.color!;
    const result = await actions.createTeam({
      name: formData.name,
      color,
      bgColor: `bg-muted`,
      textColor: `text-foreground`,
      borderColor: `border-border`,
      icon: formData.icon || 'Users',
      description: formData.description,
    });

    if (result.success) {
      setIsAddTeamDialogOpen(false);
      setFormData({ name: '', color: '#3B82F6', description: '', icon: 'Users' });
      toast.success('Team added successfully');
    } else {
      toast.error('Failed to add team');
    }
  };

  const handleEditTeam = (team: TeamConfig) => {
    setCurrentTeam(team);
    setFormData(team);
    setIsEditTeamDialogOpen(true);
  };

  const handleUpdateTeam = async () => {
    if (!formData.name || !formData.color || !formData.description || !currentTeam) {
      toast.error('Please fill in all fields');
      return;
    }

    const result = await actions.updateTeam(currentTeam.id, {
      name: formData.name,
      color: formData.color,
      description: formData.description,
      icon: formData.icon || 'Users',
    });

    if (result.success) {
      setIsEditTeamDialogOpen(false);
      setCurrentTeam(null);
      setFormData({ name: '', color: '#3B82F6', description: '', icon: 'Users' });
      toast.success('Team updated successfully');
    } else {
      toast.error('Failed to update team');
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (confirm('Are you sure you want to delete this team? This action cannot be undone.')) {
      const result = await actions.deleteTeam(teamId);
      if (result.success) {
        toast.success('Team deleted successfully');
      } else {
        toast.error('Failed to delete team');
      }
    }
  };

  const handleManageMembers = (team: TeamConfig) => {
    setCurrentTeam(team);
    setIsMembersDialogOpen(true);
  };

  const handleToggleLead = async (teamId: string, memberId: string) => {
    const member = teamMembers.find(m => m.id === memberId);
    if (!member) return;
    const newRole = member.role.includes('Team Lead')
      ? member.role.replace('Team Lead', 'Member').trim()
      : 'Team Lead';
    const result = await actions.updateTeamMember(memberId, { role: newRole });
    if (result.success) {
      toast.success('Team lead status updated');
    }
  };

  const getTeamLeads = (teamId: string): TeamMember[] => {
    return teamMembers.filter(m => m.teamId === teamId && m.role.includes('Lead'));
  };

  const getTeamMemberCount = (teamId: string): number => {
    return teamMembers.filter(m => m.teamId === teamId).length;
  };

  const getTeamMembersForTeam = (teamId: string): TeamMember[] => {
    return teamMembers.filter(m => m.teamId === teamId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Team Management</h1>
          <p className="text-muted-foreground">Configure teams, assign colors, and manage team leads</p>
        </div>
        <Button onClick={() => setIsAddTeamDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Team
        </Button>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teams.map((team) => {
          const leads = getTeamLeads(team.id);
          const memberCount = getTeamMemberCount(team.id);

          return (
            <Card key={team.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {(() => {
                      const TeamIcon = getIconComponent(team.icon);
                      return (
                        <div
                          className="w-12 h-12 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: team.color + '20' }}
                        >
                          <TeamIcon className="h-6 w-6" style={{ color: team.color }} />
                        </div>
                      );
                    })()}
                    <div>
                      <CardTitle className="text-lg">{team.name}</CardTitle>
                      <CardDescription>{team.description}</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" style={{ 
                    backgroundColor: team.color + '20',
                    borderColor: team.color,
                    color: team.color
                  }}>
                    {team.id}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Color Configuration */}
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Palette className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-foreground/80">Team Color</span>
                    </div>
                    {editingTeam !== team.id ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditColor(team.id, team.color)}
                      >
                        <Edit2 className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSaveColor(team.id)}
                        >
                          <Save className="h-3 w-3 mr-1" />
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCancelEdit}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {editingTeam === team.id ? (
                    <div className="flex items-center gap-3">
                      <Input
                        type="color"
                        value={editedColor}
                        onChange={(e) => setEditedColor(e.target.value)}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={editedColor}
                        onChange={(e) => setEditedColor(e.target.value)}
                        placeholder="#000000"
                        className="flex-1"
                      />
                      <div
                        className="w-10 h-10 rounded border-2"
                        style={{ backgroundColor: editedColor }}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded border-2"
                        style={{ backgroundColor: team.color }}
                      />
                      <code className="text-sm bg-muted px-3 py-1 rounded">
                        {team.color}
                      </code>
                    </div>
                  )}
                </div>

                {/* Team Leads Section */}
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-foreground/80">Team Leads</span>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleManageMembers(team)}>
                      <Edit2 className="h-3 w-3 mr-1" />
                      Manage
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {leads.length > 0 ? (
                      leads.map(lead => (
                        <Badge key={lead.id} variant="secondary" className="bg-blue-100 text-blue-800">
                          {lead.name}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="secondary" className="bg-muted">
                        No leads assigned
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Team Stats */}
                <div className="border-t pt-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-foreground">{memberCount}</p>
                      <p className="text-xs text-muted-foreground">Members</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{Math.floor(Math.random() * 20)}</p>
                      <p className="text-xs text-muted-foreground">Meetings</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{Math.floor(Math.random() * 50)}</p>
                      <p className="text-xs text-muted-foreground">Tasks</p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="border-t pt-4 flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEditTeam(team)}>
                    <Edit2 className="h-3 w-3 mr-1" />
                    Edit Team
                  </Button>
                  <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50" onClick={() => handleDeleteTeam(team.id)}>
                    <Trash2 className="h-3 w-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Color Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Color Preview</CardTitle>
          <CardDescription>Preview how team colors appear across the application</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {teams.map((team) => (
              <div key={team.id} className="space-y-2">
                <p className="text-sm font-medium text-foreground/80">{team.name}</p>
                <div className="flex gap-2">
                  <div
                    className="w-12 h-12 rounded"
                    style={{ backgroundColor: team.color }}
                    title="Primary"
                  />
                  <div
                    className="w-12 h-12 rounded border-2"
                    style={{ 
                      backgroundColor: team.color + '20',
                      borderColor: team.color
                    }}
                    title="Background"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Team Dialog */}
      <Dialog open={isAddTeamDialogOpen} onOpenChange={setIsAddTeamDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Team</DialogTitle>
            <DialogDescription>Create a new team and configure its properties</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="team-name">Team Name</Label>
              <Input
                id="team-name"
                placeholder="e.g., DevOps"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="team-description">Description</Label>
              <Textarea
                id="team-description"
                placeholder="Brief description of the team's role"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Team Icon</Label>
              <IconPicker
                value={formData.icon || 'Users'}
                onChange={(icon) => setFormData({ ...formData, icon })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="team-color">Team Color</Label>
              <div className="flex gap-3">
                <Input
                  id="team-color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="#000000"
                  className="flex-1"
                />
                <div
                  className="w-10 h-10 rounded border-2"
                  style={{ backgroundColor: formData.color }}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddTeamDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddTeam}>Add Team</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Team Dialog */}
      <Dialog open={isEditTeamDialogOpen} onOpenChange={setIsEditTeamDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Team</DialogTitle>
            <DialogDescription>Update team properties</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-team-name">Team Name</Label>
              <Input
                id="edit-team-name"
                placeholder="e.g., DevOps"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-team-description">Description</Label>
              <Textarea
                id="edit-team-description"
                placeholder="Brief description of the team's role"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Team Icon</Label>
              <IconPicker
                value={formData.icon || 'Users'}
                onChange={(icon) => setFormData({ ...formData, icon })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-team-color">Team Color</Label>
              <div className="flex gap-3">
                <Input
                  id="edit-team-color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="#000000"
                  className="flex-1"
                />
                <div
                  className="w-10 h-10 rounded border-2"
                  style={{ backgroundColor: formData.color }}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditTeamDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateTeam}>Update Team</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage Members Dialog */}
      <Dialog open={isMembersDialogOpen} onOpenChange={setIsMembersDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Manage Team Members - {currentTeam?.name}</DialogTitle>
            <DialogDescription>Assign team leads and manage team membership</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              {currentTeam && getTeamMembersForTeam(currentTeam.id).length > 0 ? (
                getTeamMembersForTeam(currentTeam.id).map((member) => {
                  const isLead = member.role.includes('Lead');
                  return (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                          <Users className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {isLead && (
                          <Badge className="bg-blue-100 text-blue-800 border-0">Team Lead</Badge>
                        )}
                        <Button
                          size="sm"
                          variant={isLead ? 'outline' : 'default'}
                          onClick={() => handleToggleLead(currentTeam.id, member.id)}
                        >
                          {isLead ? (
                            <>
                              <UserMinus className="h-3 w-3 mr-1" />
                              Remove Lead
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3 w-3 mr-1" />
                              Make Lead
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No members in this team
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsMembersDialogOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}