import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { TeamSelector } from '@/app/components/ui/TeamSelector';
import { useAppStore } from '@/app/hooks/useAppStore';
import { toast } from 'sonner';

interface CreateTaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  noteId?: string;
  meetingId?: string;
}

interface TaskFormData {
  title: string;
  description: string;
  priority: string;
  dueDate: string;
  assignedTo: string;
  assignedToName: string;
  teamId?: string;
  teamName?: string;
}

export function CreateTaskDialog({ isOpen, onClose, onSuccess, noteId, meetingId }: CreateTaskDialogProps) {
  const { actions, reads } = useAppStore('tasks');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    assignedTo: '',
    assignedToName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title) {
      toast.error('Please enter a task title');
      return;
    }

    setLoading(true);
    const result = await actions.createTask({
      title: formData.title,
      description: formData.description,
      status: 'NotStarted',
      priority: formData.priority,
      assigneeId: formData.assignedTo || 'USR-001',
      assigneeName: formData.assignedToName || 'Unassigned',
      meetingId: meetingId || null,
      dueDate: formData.dueDate || new Date(Date.now() + 7 * 86400000).toISOString(),
      completedDate: null,
      teamId: formData.teamId || 'product',
      teamName: formData.teamName || 'Product',
      createdBy: 'USR-001',
      createdByName: 'Current User',
    });
    setLoading(false);

    if (result.success) {
      toast.success('Task created successfully');
      onSuccess();
      handleClose();
    } else {
      toast.error(result.error.message);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      dueDate: '',
      assignedTo: '',
      assignedToName: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-purple-50 to-white">
          <h2 className="text-2xl font-bold text-gray-900">Create New Task</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
          {/* Title */}
          <div>
            <Label htmlFor="title" className="required">
              Task Title *
            </Label>
            <Input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Update project documentation"
              required
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed description of the task..."
              rows={4}
            />
          </div>

          {/* Priority and Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="priority">Priority</Label>
              <select
                id="priority"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>
          </div>

          {/* Team and Assignee */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <TeamSelector
                value={formData.teamId || ''}
                onChange={(teamId) => {
                  const team = reads.getTeamById(teamId);
                  setFormData({ 
                    ...formData, 
                    teamId,
                    teamName: team?.name
                  });
                }}
                label="Team"
              />
            </div>
            <div>
              <Label htmlFor="assignedToName">Assigned To</Label>
              <Input
                id="assignedToName"
                type="text"
                value={formData.assignedToName}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  assignedToName: e.target.value,
                  assignedTo: e.target.value // In real app, would be user ID
                })}
                placeholder="Enter name..."
              />
            </div>
          </div>

          {/* Priority Color Preview */}
          <div className="p-4 rounded-lg border bg-gray-50">
            <div className="text-sm text-gray-600 mb-2">Task Priority Preview:</div>
            <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
              formData.priority === 'Critical' ? 'bg-red-100 text-red-800' :
              formData.priority === 'High' ? 'bg-orange-100 text-orange-800' :
              formData.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              {formData.priority} Priority
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}