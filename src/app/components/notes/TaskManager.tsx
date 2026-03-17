import React, { useState } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Plus, Search, Filter, CheckCircle2, Clock, AlertCircle, Circle } from 'lucide-react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';
import { TeamBadge, TeamColorIndicator } from '@/app/components/ui/TeamBadge';
import { useAppStore } from '@/app/hooks/useAppStore';
import type { Task } from '@/app/lib/appStore';
import { CreateTaskDialog } from './CreateTaskDialog';
import { toast } from 'sonner';

type ViewMode = 'list' | 'kanban';

const ITEM_TYPE = 'TASK';

interface DragItem {
  taskId: string;
  status: string;
}

// Simple draggable task card
function TaskCard({ task, onStatusChange }: { task: Task; onStatusChange: (taskId: string, newStatus: string) => void }) {
  const { reads } = useAppStore('teams');
  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: { taskId: task.taskId, status: task.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const isOverdue = (task: Task) => {
    if (!task.dueDate || task.status === 'Completed') return false;
    return new Date(task.dueDate) < new Date();
  };

  return (
    <div ref={drag} className={isDragging ? 'opacity-50' : ''}>
      <Card
        className="p-4 hover:shadow-md transition-shadow cursor-move"
        style={{
          borderLeft: task.teamId ? `4px solid ${reads.getTeamColor(task.teamId)}` : undefined
        }}
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {task.teamId && <TeamColorIndicator teamId={task.teamId} size="sm" />}
                <h4 className="font-semibold text-gray-900">{task.title}</h4>
              </div>
              {task.description && (
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{task.description}</p>
              )}
            </div>
            <Badge className={getPriorityColor(task.priority)} variant="outline">
              {task.priority}
            </Badge>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500">
            {task.dueDate && (
              <div className={`flex items-center gap-1 ${isOverdue(task) ? 'text-red-600 font-semibold' : ''}`}>
                <Clock className="h-3 w-3" />
                <span>{formatDate(task.dueDate)}</span>
                {isOverdue(task) && <span>(Overdue)</span>}
              </div>
            )}
            {task.assigneeName && (
              <div className="flex items-center gap-1">
                <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-xs">
                  {task.assigneeName.charAt(0).toUpperCase()}
                </div>
                <span>{task.assigneeName}</span>
              </div>
            )}
            {task.teamId && (
              <TeamBadge teamId={task.teamId} variant="subtle" showName={true} className="text-xs" />
            )}
          </div>

          {/* Quick Actions */}
          {task.status !== 'Completed' && (
            <div className="flex gap-2 pt-2 border-t">
              {task.status === 'NotStarted' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onStatusChange(task.taskId, 'InProgress')}
                  className="flex-1 text-xs"
                >
                  Start
                </Button>
              )}
              {task.status === 'InProgress' && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onStatusChange(task.taskId, 'Completed')}
                    className="flex-1 text-xs"
                  >
                    Complete
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onStatusChange(task.taskId, 'Blocked')}
                    className="flex-1 text-xs"
                  >
                    Block
                  </Button>
                </>
              )}
              {task.status === 'Blocked' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onStatusChange(task.taskId, 'InProgress')}
                  className="flex-1 text-xs"
                >
                  Resume
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

// Drop zone column
function KanbanColumn({ 
  status, 
  title, 
  tasks, 
  icon, 
  color,
  onDrop,
  onStatusChange,
}: {
  status: string;
  title: string;
  tasks: Task[];
  icon: React.ReactNode;
  color: string;
  onDrop: (item: DragItem, status: string) => void;
  onStatusChange: (taskId: string, newStatus: string) => void;
}) {
  const [{ isOver }, drop] = useDrop({
    accept: ITEM_TYPE,
    drop: (item: DragItem) => onDrop(item, status),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div className="flex-1 min-w-[280px]">
      <div
        ref={drop}
        className={`h-full transition-colors ${
          isOver ? 'bg-blue-50 ring-2 ring-blue-300' : ''
        }`}
      >
        <div className={`${color} rounded-t-lg p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <Badge variant="secondary" className="bg-white/50">
              {tasks.length}
            </Badge>
          </div>
        </div>

        <div className="p-4 space-y-3 min-h-[400px] bg-gray-50 rounded-b-lg">
          {tasks.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Circle className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No tasks</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={onStatusChange}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function TaskManager() {
  const { tasks: storeTasks, teams, actions } = useAppStore('tasks', 'teams');
  const [view, setView] = useState<ViewMode>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [teamFilter, setTeamFilter] = useState<string>('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    const task = storeTasks.find(t => t.taskId === taskId);
    if (!task) return;
    const result = await actions.updateTask(task.id, { status: newStatus });
    if (result.success) {
      toast.success('Task status updated');
    } else {
      toast.error('Failed to update task status');
    }
  };

  const handleDrop = async (item: DragItem, newStatus: string) => {
    if (item.status === newStatus) return;
    await updateTaskStatus(item.taskId, newStatus);
  };

  const handleTaskCreated = () => {
    setShowCreateDialog(false);
  };

  const getTasksByStatus = (status: string) => {
    let filtered = storeTasks.filter(task => task.status === status);

    if (searchTerm) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }

    if (teamFilter !== 'all') {
      filtered = filtered.filter(task => task.teamId === teamFilter);
    }

    return filtered;
  };

  const columns = [
    {
      status: 'NotStarted',
      title: 'Not Started',
      icon: <Circle className="h-5 w-5 text-gray-600" />,
      color: 'bg-gray-100',
    },
    {
      status: 'InProgress',
      title: 'In Progress',
      icon: <Clock className="h-5 w-5 text-blue-600" />,
      color: 'bg-blue-100',
    },
    {
      status: 'Blocked',
      title: 'Blocked',
      icon: <AlertCircle className="h-5 w-5 text-red-600" />,
      color: 'bg-red-100',
    },
    {
      status: 'Completed',
      title: 'Completed',
      icon: <CheckCircle2 className="h-5 w-5 text-green-600" />,
      color: 'bg-green-100',
    },
  ];

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Task Manager</h1>
            <p className="text-gray-600 mt-1">Drag tasks between columns or use buttons to update status</p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Task
          </Button>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-600" />
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-600" />
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Teams</option>
                {teams.map(team => (
                  <option key={team.id} value={team.id}>{team.name}</option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Kanban Board */}
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((col) => (
            <KanbanColumn
              key={col.status}
              status={col.status}
              title={col.title}
              tasks={getTasksByStatus(col.status)}
              icon={col.icon}
              color={col.color}
              onDrop={handleDrop}
              onStatusChange={updateTaskStatus}
            />
          ))}
        </div>

        {/* Create Task Dialog */}
        <CreateTaskDialog
          isOpen={showCreateDialog}
          onClose={() => setShowCreateDialog(false)}
          onSuccess={handleTaskCreated}
        />
      </div>
    </DndProvider>
  );
}