import React, { useState, useMemo } from 'react';
import { ArrowLeft, Calendar, Clock, Users, MapPin, Video, Plus, FileText, CheckSquare, AlertCircle } from 'lucide-react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { useAppStore } from '@/app/hooks/useAppStore';
import type { Note, Task, ActionPoint } from '@/app/lib/appStore';
import { NoteEditor } from './NoteEditor';
import { CreateTaskDialog } from './CreateTaskDialog';
import { toast } from 'sonner';

interface MeetingDetailViewProps {
  meetingId: string;
  onBack: () => void;
}

export function MeetingDetailView({ meetingId, onBack }: MeetingDetailViewProps) {
  const { meetings, notes: allNotes, tasks: allTasks, actionPoints: allActionPoints, actions, reads } = useAppStore('meetings', 'notes', 'tasks', 'actionPoints', 'teams');
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | undefined>();

  const meeting = useMemo(() => meetings.find(m => m.meetingId === meetingId), [meetings, meetingId]);
  const notes = useMemo(() => allNotes.filter(n => n.meetingId === meetingId), [allNotes, meetingId]);
  const tasks = useMemo(() => allTasks.filter(t => t.meetingId === meetingId), [allTasks, meetingId]);
  const actionPointsList = useMemo(() => allActionPoints.filter(a => a.meetingId === meetingId), [allActionPoints, meetingId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'InProgress': return 'bg-blue-100 text-blue-800';
      case 'Scheduled': return 'bg-purple-100 text-purple-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'High': return 'bg-orange-100 text-orange-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleEditNote = (note: Note) => {
    setSelectedNote(note);
    setShowNoteEditor(true);
  };

  const handleConvertToTask = async (actionId: number) => {
    if (!confirm('Convert this action point to a task?')) return;
    const ap = allActionPoints.find(a => a.id === actionId);
    if (!ap) return;
    const result = await actions.createTask({
      title: ap.description,
      description: `Converted from action point: ${ap.description}`,
      status: 'NotStarted',
      priority: ap.priority,
      assigneeId: ap.assigneeId,
      assigneeName: ap.assigneeName,
      meetingId: meetingId,
      dueDate: ap.dueDate,
      completedDate: null,
      teamId: 'product',
      teamName: 'Product',
      createdBy: 'USR-001',
      createdByName: 'Current User',
    });
    if (result.success) {
      toast.success('Action point converted to task');
      await actions.updateActionPoint(actionId, { status: 'Completed' });
    } else {
      toast.error('Failed to convert action point');
    }
  };

  if (!meeting) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="p-12 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Meeting not found</h3>
          <p className="text-gray-600 mb-4">The meeting you're looking for doesn't exist.</p>
          <Button onClick={onBack}>Go Back</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header - Consistent with other dashboards */}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-gray-900">{meeting.title}</h1>
              <Badge className={getStatusColor(meeting.status)}>{meeting.status}</Badge>
              <Badge variant="outline">{meeting.type}</Badge>
            </div>
            {meeting.description && (
              <p className="text-gray-600 mt-1">{meeting.description}</p>
            )}
          </div>
        </div>

        {/* Meeting Info - Simple cards like other dashboards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-600">Date</p>
                <p className="font-semibold text-sm">{formatDate(meeting.meetingDate)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-xs text-gray-600">Duration</p>
                <p className="font-semibold text-sm">{meeting.duration || 60} minutes</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              {meeting.isVirtual ? (
                <Video className="h-5 w-5 text-purple-600" />
              ) : (
                <MapPin className="h-5 w-5 text-orange-600" />
              )}
              <div>
                <p className="text-xs text-gray-600">Location</p>
                <p className="font-semibold text-sm truncate">
                  {meeting.isVirtual ? 'Virtual' : meeting.location || 'TBD'}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-600">Attendees</p>
                <p className="font-semibold text-sm">
                  {meeting.attendeeNames ? meeting.attendeeNames.split(',').length : 0}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Stats - Consistent with dashboard pattern */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Notes</p>
                <p className="text-2xl font-bold text-gray-900">{notes.length}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
              </div>
              <CheckSquare className="h-8 w-8 text-green-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Action Points</p>
                <p className="text-2xl font-bold text-gray-900">{actionPointsList.length}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-purple-600" />
            </div>
          </Card>
        </div>

        {/* Tabbed Content */}
        <Card>
          <Tabs defaultValue="notes" className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0">
              <TabsTrigger value="notes" className="rounded-none">
                Notes ({notes.length})
              </TabsTrigger>
              <TabsTrigger value="tasks" className="rounded-none">
                Tasks ({tasks.length})
              </TabsTrigger>
              <TabsTrigger value="actions" className="rounded-none">
                Action Points ({actionPointsList.length})
              </TabsTrigger>
            </TabsList>

            {/* Notes Tab */}
            <TabsContent value="notes" className="p-6">
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button onClick={() => setShowNoteEditor(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Note
                  </Button>
                </div>

                {notes.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No notes yet</p>
                    <Button onClick={() => setShowNoteEditor(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Note
                    </Button>
                  </div>
                ) : (
                  notes.map((note) => (
                    <Card key={note.id} className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900">{note.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">
                            by {note.createdByName} • {new Date(note.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        {note.isAiEnhanced && (
                          <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                            AI Enhanced
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-700 whitespace-pre-line">{note.content}</p>
                      {note.aiSummary && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm font-semibold text-blue-900 mb-1">AI Summary:</p>
                          <p className="text-sm text-blue-800">{note.aiSummary}</p>
                        </div>
                      )}
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* Tasks Tab */}
            <TabsContent value="tasks" className="p-6">
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button onClick={() => setShowTaskDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Task
                  </Button>
                </div>

                {tasks.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No tasks yet</p>
                    <Button onClick={() => setShowTaskDialog(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Task
                    </Button>
                  </div>
                ) : (
                  tasks.map((task) => (
                    <Card 
                      key={task.id} 
                      className={`p-4 ${task.teamId ? `border-l-4 ${reads.getTeamBorderColorClass(task.teamId)}` : ''}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <h4 className="font-semibold text-gray-900">{task.title}</h4>
                            <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                            <Badge variant="outline">{task.status}</Badge>
                            {task.teamId && task.teamName && (
                              <Badge className={`${reads.getTeamBgColorClass(task.teamId)} ${reads.getTeamTextColorClass(task.teamId)} border-0`}>
                                {task.teamName}
                              </Badge>
                            )}
                          </div>
                          {task.description && (
                            <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                          )}
                          {task.assigneeName && (
                            <p className="text-xs text-gray-500">Assigned to: {task.assigneeName}</p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* Action Points Tab */}
            <TabsContent value="actions" className="p-6">
              <div className="space-y-3">
                {actionPointsList.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No action points yet</p>
                  </div>
                ) : (
                  actionPointsList.map((action) => (
                    <Card 
                      key={action.id} 
                      className="p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-gray-900 font-medium mb-2">{action.description}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge className={getPriorityColor(action.priority)}>{action.priority}</Badge>
                            <Badge variant="outline">{action.status}</Badge>
                            {action.assigneeName && <span className="text-sm text-gray-600">→ {action.assigneeName}</span>}
                          </div>
                        </div>
                        {action.status !== 'Completed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleConvertToTask(action.id)}
                          >
                            <CheckSquare className="h-3 w-3 mr-1" />
                            Convert to Task
                          </Button>
                        )}
                        {action.status === 'Completed' && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            Converted
                          </Badge>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Dialogs */}
        <NoteEditor
          isOpen={showNoteEditor}
          onClose={() => {
            setShowNoteEditor(false);
            setSelectedNote(undefined);
          }}
          onSuccess={() => {}}
          meetingId={meeting.meetingId}
          existingNote={selectedNote}
        />

        <CreateTaskDialog
          isOpen={showTaskDialog}
          onClose={() => setShowTaskDialog(false)}
          onSuccess={() => {}}
          meetingId={meeting.meetingId}
        />
      </div>
    </div>
  );
}