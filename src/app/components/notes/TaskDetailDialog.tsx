import React, { useMemo } from 'react';
import { X, Clock, User, Calendar, Tag, AlertCircle, CheckCircle2, FileText } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { TeamBadge, TeamColorIndicator } from '@/app/components/ui/TeamBadge';
import { useAppStore } from '@/app/hooks/useAppStore';
import type { Task } from '@/app/lib/appStore';
import { toast } from 'sonner';

interface TaskDetailDialogProps {
  taskId: string;
  onBack: () => void;
}

export function TaskDetailDialog({ taskId, onBack }: TaskDetailDialogProps) {
  const { tasks, actions, reads } = useAppStore('tasks');
  
  const task = useMemo(() => tasks.find(t => t.taskId === taskId) || null, [tasks, taskId]);

  const handleStatusChange = async (newStatus: string) => {
    if (!task) return;
    const result = await actions.updateTask(task.id, { status: newStatus });
    if (result.success) {
      toast.success('Task status updated');
    } else {
      toast.error('Failed to update task status');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'InProgress': return 'bg-blue-100 text-blue-800';
      case 'Blocked': return 'bg-red-100 text-red-800';
      case 'OnHold': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isOverdue = (task: Task) => {
    if (!task.dueDate || task.status === 'Completed') return false;
    return new Date(task.dueDate) < new Date();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {task?.teamId && <TeamColorIndicator teamId={task.teamId} size="lg" />}
            <h2 className="text-2xl font-bold text-gray-900">Task Details</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onBack}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        {task ? (
          <div className="p-6 space-y-6">
            {/* Title and Status */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <h3 className="text-xl font-semibold text-gray-900">{task.title}</h3>
                <div className="flex items-center gap-2">
                  <Badge className={getPriorityColor(task.priority)} variant="outline">
                    {task.priority}
                  </Badge>
                  <Badge className={getStatusColor(task.status)}>
                    {task.status}
                  </Badge>
                </div>
              </div>
              
              {task.teamId && (
                <div className="mb-4">
                  <TeamBadge teamId={task.teamId} variant="default" showName={true} />
                </div>
              )}
            </div>

            {/* Description */}
            {task.description && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <h4 className="font-semibold text-gray-700">Description</h4>
                </div>
                <p className="text-gray-700 pl-6">{task.description}</p>
              </div>
            )}

            {/* Task Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
              {/* Due Date */}
              {task.dueDate && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Due Date</p>
                    <p className={`text-gray-900 ${isOverdue(task) ? 'text-red-600 font-semibold' : ''}`}>
                      {formatDate(task.dueDate)}
                      {isOverdue(task) && <span className="ml-2 text-xs">(Overdue)</span>}
                    </p>
                  </div>
                </div>
              )}

              {/* Assigned To */}
              {task.assigneeName && (
                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Assigned To</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white font-semibold text-xs"
                        style={{ backgroundColor: task.teamId ? reads.getTeamColor(task.teamId) : '#3b82f6' }}
                      >
                        {task.assigneeName.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-gray-900">{task.assigneeName}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Team */}
              {task.teamName && (
                <div className="flex items-start gap-3">
                  <Tag className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Team</p>
                    <p className="text-gray-900">{task.teamName}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Status Change Buttons */}
            <div>
              <h4 className="font-semibold text-gray-700 mb-3">Update Status</h4>
              <div className="flex flex-wrap gap-2">
                {['NotStarted', 'InProgress', 'Blocked', 'OnHold', 'Completed'].map((status) => (
                  <Button
                    key={status}
                    variant={task.status === status ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleStatusChange(status)}
                    disabled={task.status === status}
                  >
                    {status.replace(/([A-Z])/g, ' $1').trim()}
                  </Button>
                ))}
              </div>
            </div>

            {/* Metadata */}
            <div className="border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Created by:</span> {task.createdByName}
                </div>
                {task.createdAt && (
                  <div>
                    <span className="font-medium">Created:</span> {formatDate(task.createdAt)}
                  </div>
                )}
                {task.updatedAt && (
                  <div>
                    <span className="font-medium">Last updated:</span> {formatDate(task.updatedAt)}
                  </div>
                )}
                {task.taskId && (
                  <div>
                    <span className="font-medium">Task ID:</span> {task.taskId}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-600">
            Task not found
          </div>
        )}

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end">
          <Button onClick={onBack}>Close</Button>
        </div>
      </div>
    </div>
  );
}