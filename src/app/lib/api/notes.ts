import { appStore, type Meeting, type Note, type Task, type ActionPoint } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

// ─── Meetings ──────────────────────────────────────────

export async function getMeetings(): Promise<ApiResult<Meeting[]>> {
  return mockApiCall(() => appStore.meetings);
}

export async function createMeeting(data: Omit<Meeting, 'id' | 'meetingId' | 'createdAt' | 'updatedAt' | 'totalNotes' | 'totalTasks' | 'totalActionPoints'>): Promise<ApiResult<Meeting>> {
  if (!data.title.trim()) return errorResponse('VALIDATION_ERROR', 'Meeting title is required');
  return mockApiCall(() => appStore.createMeeting(data));
}

export async function updateMeeting(id: number, data: Partial<Meeting>): Promise<ApiResult<Meeting>> {
  return mockApiCall(() => {
    const result = appStore.updateMeeting(id, data);
    if (!result) throw new Error(`Meeting ${id} not found`);
    return result;
  });
}

export async function deleteMeeting(id: number): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteMeeting(id);
    if (!result) throw new Error(`Meeting ${id} not found`);
    return result;
  });
}

// ─── Notes ─────────────────────────────────────────────

export async function getNotes(): Promise<ApiResult<Note[]>> {
  return mockApiCall(() => appStore.notes);
}

export async function createNote(data: Omit<Note, 'id' | 'noteId' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<Note>> {
  if (!data.title.trim()) return errorResponse('VALIDATION_ERROR', 'Note title is required');
  return mockApiCall(() => appStore.createNote(data));
}

export async function updateNote(id: number, data: Partial<Note>): Promise<ApiResult<Note>> {
  return mockApiCall(() => {
    const result = appStore.updateNote(id, data);
    if (!result) throw new Error(`Note ${id} not found`);
    return result;
  });
}

export async function deleteNote(id: number): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteNote(id);
    if (!result) throw new Error(`Note ${id} not found`);
    return result;
  });
}

export async function enhanceNote(noteId: string, content: string): Promise<ApiResult<{
  summary: string; keyPoints: string[]; improvedContent: string;
}>> {
  return mockApiCall(() => ({
    summary: 'AI-generated summary of the note content. Key points identified and action items extracted.',
    keyPoints: ['Main topic discussed', 'Important decision made', 'Action items identified'],
    improvedContent: content + '\n\n[AI Enhancement Applied]',
  }));
}

export async function extractActions(noteId: string): Promise<ApiResult<Array<{
  description: string; priority: string; suggestedAssignee?: string; suggestedDueDate: string;
}>>> {
  return mockApiCall(() => [
    { description: 'Follow up with client on requirements', priority: 'High', suggestedAssignee: 'John Doe', suggestedDueDate: new Date(Date.now() + 7 * 86400000).toISOString() },
    { description: 'Update project documentation', priority: 'Medium', suggestedDueDate: new Date(Date.now() + 14 * 86400000).toISOString() },
  ]);
}

// ─── Tasks ─────────────────────────────────────────────

export async function getTasks(): Promise<ApiResult<Task[]>> {
  return mockApiCall(() => appStore.tasks);
}

export async function createTask(data: Omit<Task, 'id' | 'taskId' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<Task>> {
  if (!data.title.trim()) return errorResponse('VALIDATION_ERROR', 'Task title is required');
  return mockApiCall(() => appStore.createTask(data));
}

export async function updateTask(id: number, data: Partial<Task>): Promise<ApiResult<Task>> {
  return mockApiCall(() => {
    const result = appStore.updateTask(id, data);
    if (!result) throw new Error(`Task ${id} not found`);
    return result;
  });
}

export async function deleteTask(id: number): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteTask(id);
    if (!result) throw new Error(`Task ${id} not found`);
    return result;
  });
}

// ─── Action Points ─────────────────────────────────────

export async function getActionPoints(): Promise<ApiResult<ActionPoint[]>> {
  return mockApiCall(() => appStore.actionPoints);
}

export async function createActionPoint(data: Omit<ActionPoint, 'id' | 'actionPointId' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<ActionPoint>> {
  return mockApiCall(() => appStore.createActionPoint(data));
}

export async function updateActionPoint(id: number, data: Partial<ActionPoint>): Promise<ApiResult<ActionPoint>> {
  return mockApiCall(() => {
    const result = appStore.updateActionPoint(id, data);
    if (!result) throw new Error(`Action point ${id} not found`);
    return result;
  });
}

export async function deleteActionPoint(id: number): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteActionPoint(id);
    if (!result) throw new Error(`Action point ${id} not found`);
    return result;
  });
}

// ─── Metrics ───────────────────────────────────────────

export async function getMeetingMetrics(): Promise<ApiResult<{
  totalMeetings: number; scheduledMeetings: number; completedMeetings: number;
  totalNotes: number; totalTasks: number; totalActionPoints: number;
  upcomingMeetingsThisWeek: number; upcomingMeetingsThisMonth: number;
}>> {
  return mockApiCall(() => ({
    totalMeetings: appStore.meetings.length,
    scheduledMeetings: appStore.meetings.filter(m => m.status === 'Scheduled').length,
    completedMeetings: appStore.meetings.filter(m => m.status === 'Completed').length,
    totalNotes: appStore.notes.length,
    totalTasks: appStore.tasks.length,
    totalActionPoints: appStore.actionPoints.length,
    upcomingMeetingsThisWeek: 3,
    upcomingMeetingsThisMonth: 8,
  }));
}
