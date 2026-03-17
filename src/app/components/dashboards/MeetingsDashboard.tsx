import React, { useState, useMemo } from 'react';
import { Calendar, Plus, Search, Clock, Users, FileText, CheckSquare, AlertCircle } from 'lucide-react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';
import { useAppStore } from '@/app/hooks/useAppStore';
import { CalendarView } from '@/app/components/notes/CalendarView';
import { CreateMeetingDialog } from '@/app/components/notes/CreateMeetingDialog';
import { MeetingDetailView } from '@/app/components/notes/MeetingDetailView';
import { TaskDetailDialog } from '@/app/components/notes/TaskDetailDialog';

export function MeetingsDashboard() {
  const { meetings, notes, tasks, actionPoints, teams } = useAppStore('meetings', 'notes', 'tasks', 'actionPoints', 'teams');
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [teamFilter, setTeamFilter] = useState<string>('all');
  const [selectedMeeting, setSelectedMeeting] = useState<(typeof meetings)[0] | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const filteredMeetings = useMemo(() => {
    return meetings.filter(m => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (typeFilter !== 'all' && m.type !== typeFilter) return false;
      if (teamFilter !== 'all' && m.teamId !== teamFilter) return false;
      if (searchTerm && !m.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  }, [meetings, statusFilter, typeFilter, teamFilter, searchTerm]);

  const metricsData = useMemo(() => ({
    totalMeetings: meetings.length,
    totalNotes: notes.length,
    totalTasks: tasks.length,
    totalActionPoints: actionPoints.length,
    upcomingThisWeek: meetings.filter(m => {
      const d = new Date(m.meetingDate);
      const now = new Date();
      const weekFromNow = new Date(now.getTime() + 7 * 86400000);
      return d >= now && d <= weekFromNow;
    }).length,
  }), [meetings, notes, tasks, actionPoints]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-brand-success-light text-brand-success';
      case 'InProgress': return 'bg-brand-primary-light text-brand-primary';
      case 'Scheduled': return 'bg-purple-100 text-purple-800';
      case 'Cancelled': return 'bg-brand-error-light text-brand-error';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Monthly': return 'bg-brand-primary-light text-brand-primary';
      case 'Weekly': return 'bg-brand-success-light text-brand-success';
      case 'Quarterly': return 'bg-purple-100 text-purple-800';
      case 'AdHoc': return 'bg-brand-warning-light text-brand-warning';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const handleCalendarEventClick = (event: any) => {
    if (event.eventType === 'meeting') {
      const meeting = meetings.find(m => m.meetingId === event.eventId);
      if (meeting) setSelectedMeeting(meeting);
    } else {
      setSelectedTaskId(event.eventId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Meetings & Notes</h1>
          <p className="text-gray-600 mt-1">Manage meetings, take AI-powered notes, and track action items</p>
        </div>
        <Button className="gap-2" onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4" />
          New Meeting
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Meetings</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{metricsData.totalMeetings}</p>
              <p className="text-xs text-gray-500 mt-1">{metricsData.upcomingThisWeek} this week</p>
            </div>
            <div className="bg-brand-primary-light p-3 rounded-lg">
              <Calendar className="h-6 w-6 text-brand-primary" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Notes</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{metricsData.totalNotes}</p>
              <p className="text-xs text-brand-success mt-1">
                {metricsData.totalMeetings > 0 ? Math.round((metricsData.totalNotes / metricsData.totalMeetings) * 10) / 10 : 0} per meeting
              </p>
            </div>
            <div className="bg-brand-success-light p-3 rounded-lg">
              <FileText className="h-6 w-6 text-brand-success" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Tasks</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{metricsData.totalTasks}</p>
              <p className="text-xs text-brand-warning mt-1">From meetings</p>
            </div>
            <div className="bg-brand-warning-light p-3 rounded-lg">
              <CheckSquare className="h-6 w-6 text-brand-warning" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Action Points</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{metricsData.totalActionPoints}</p>
              <p className="text-xs text-purple-600 mt-1">Tracked items</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <AlertCircle className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input type="text" placeholder="Search meetings..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 px-4 rounded-md border border-gray-300 bg-white text-sm">
            <option value="all">All Status</option>
            <option value="Scheduled">Scheduled</option>
            <option value="InProgress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="h-10 px-4 rounded-md border border-gray-300 bg-white text-sm">
            <option value="all">All Types</option>
            <option value="Monthly">Monthly</option>
            <option value="Weekly">Weekly</option>
            <option value="Quarterly">Quarterly</option>
            <option value="AdHoc">Ad Hoc</option>
          </select>
          <select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)} className="h-10 px-4 rounded-md border border-gray-300 bg-white text-sm">
            <option value="all">All Teams</option>
            {teams.map(team => (
              <option key={team.id} value={team.id}>{team.name}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <Button variant={view === 'list' ? 'default' : 'outline'} size="sm" onClick={() => setView('list')}>List</Button>
            <Button variant={view === 'calendar' ? 'default' : 'outline'} size="sm" onClick={() => setView('calendar')}>
              <Calendar className="h-4 w-4 mr-2" />Calendar
            </Button>
          </div>
        </div>
      </Card>

      {view === 'list' && (
        <div className="space-y-4">
          {filteredMeetings.length === 0 ? (
            <Card className="p-12 text-center">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No meetings found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || statusFilter !== 'all' || typeFilter !== 'all' || teamFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Get started by creating your first meeting'}
              </p>
              <Button className="gap-2" onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4" />Create Meeting
              </Button>
            </Card>
          ) : (
            filteredMeetings.map((meeting) => (
              <Card key={meeting.id} className="p-6 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedMeeting(meeting)}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{meeting.title}</h3>
                      <Badge className={getStatusColor(meeting.status)}>{meeting.status}</Badge>
                      <Badge className={getTypeColor(meeting.type)}>{meeting.type}</Badge>
                    </div>
                    {meeting.description && <p className="text-gray-600 text-sm mb-3">{meeting.description}</p>}
                    <div className="flex items-center gap-6 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{formatDate(meeting.meetingDate)}</span>
                        {meeting.duration && <span>({meeting.duration} min)</span>}
                      </div>
                      {meeting.attendeeNames && (
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>{meeting.attendeeNames}</span>
                        </div>
                      )}
                      {meeting.isVirtual && meeting.meetingLink && (
                        <Badge variant="outline" className="text-brand-primary">Virtual</Badge>
                      )}
                    </div>
                    {meeting.agenda && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-semibold mb-1">Agenda:</p>
                        <p className="text-sm text-gray-700 whitespace-pre-line">{meeting.agenda}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-4 ml-6">
                    <div className="text-center">
                      <div className="bg-blue-100 text-blue-600 rounded-full w-10 h-10 flex items-center justify-center font-semibold mb-1">{meeting.totalNotes || 0}</div>
                      <p className="text-xs text-gray-500">Notes</p>
                    </div>
                    <div className="text-center">
                      <div className="bg-brand-success-light text-brand-success rounded-full w-10 h-10 flex items-center justify-center font-semibold mb-1">{meeting.totalTasks || 0}</div>
                      <p className="text-xs text-gray-500">Tasks</p>
                    </div>
                    <div className="text-center">
                      <div className="bg-purple-100 text-purple-600 rounded-full w-10 h-10 flex items-center justify-center font-semibold mb-1">{meeting.totalActionPoints || 0}</div>
                      <p className="text-xs text-gray-500">Actions</p>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {view === 'calendar' && <CalendarView onEventClick={handleCalendarEventClick} />}

      <CreateMeetingDialog isOpen={showCreateDialog} onClose={() => setShowCreateDialog(false)} onSuccess={() => {}} />

      {selectedMeeting && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
          <MeetingDetailView meetingId={selectedMeeting.meetingId} onBack={() => setSelectedMeeting(null)} />
        </div>
      )}

      {selectedTaskId && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
          <TaskDetailDialog taskId={selectedTaskId} onBack={() => setSelectedTaskId(null)} />
        </div>
      )}
    </div>
  );
}