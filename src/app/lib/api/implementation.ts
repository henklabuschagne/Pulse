import { appStore, type Project } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

export async function getProjects(): Promise<ApiResult<Project[]>> {
  return mockApiCall(() => appStore.projects);
}

export async function createProject(data: Omit<Project, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<Project>> {
  if (!data.name.trim()) return errorResponse('VALIDATION_ERROR', 'Project name is required');
  return mockApiCall(() => appStore.createProject(data));
}

export async function updateProject(id: string, data: Partial<Project>): Promise<ApiResult<Project>> {
  return mockApiCall(() => {
    const result = appStore.updateProject(id, data);
    if (!result) throw new Error(`Project ${id} not found`);
    return result;
  });
}

export async function deleteProject(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteProject(id);
    if (!result) throw new Error(`Project ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<{
  activeProjects: number; completedProjects: number; totalBudget: number; totalSpent: number;
  avgProgress: number; onTimeProjects: number; delayedProjects: number; budgetUtilization: number;
}>> {
  return mockApiCall(() => {
    const prjs = appStore.projects;
    const totalBudget = prjs.reduce((a, p) => a + p.budget, 0);
    const totalSpent = prjs.reduce((a, p) => a + p.spent, 0);
    return {
      activeProjects: prjs.filter(p => p.status === 'InProgress').length,
      completedProjects: prjs.filter(p => p.status === 'Completed').length,
      totalBudget,
      totalSpent,
      avgProgress: Math.round(prjs.reduce((a, p) => a + p.progress, 0) / (prjs.length || 1)),
      onTimeProjects: prjs.filter(p => p.status === 'Completed' || new Date(p.deadline) > new Date()).length,
      delayedProjects: prjs.filter(p => p.status !== 'Completed' && new Date(p.deadline) < new Date()).length,
      budgetUtilization: Math.round((totalSpent / (totalBudget || 1)) * 100),
    };
  });
}
