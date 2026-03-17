import { appStore, type TeamConfig, type TeamMember, type User } from '../appStore';
import { mockApiCall } from './config';
import type { ApiResult } from './types';

export async function getTeams(): Promise<ApiResult<TeamConfig[]>> {
  return mockApiCall(() => appStore.teams);
}

export async function createTeam(data: Omit<TeamConfig, 'id'>): Promise<ApiResult<TeamConfig>> {
  if (!data.name.trim()) return mockApiCall(() => { throw new Error('Team name is required'); });
  return mockApiCall(() => appStore.createTeam(data));
}

export async function updateTeam(id: string, data: Partial<TeamConfig>): Promise<ApiResult<TeamConfig>> {
  return mockApiCall(() => {
    const result = appStore.updateTeam(id, data);
    if (!result) throw new Error(`Team ${id} not found`);
    return result;
  });
}

export async function deleteTeam(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteTeam(id);
    if (!result) throw new Error(`Team ${id} not found`);
    return result;
  });
}

export async function getTeamMembers(teamId?: string): Promise<ApiResult<TeamMember[]>> {
  return mockApiCall(() => teamId ? appStore.getTeamMembers(teamId) : appStore.teamMembers);
}

export async function createTeamMember(data: Omit<TeamMember, 'id'>): Promise<ApiResult<TeamMember>> {
  return mockApiCall(() => appStore.createTeamMember(data));
}

export async function updateTeamMember(id: string, data: Partial<TeamMember>): Promise<ApiResult<TeamMember>> {
  return mockApiCall(() => {
    const result = appStore.updateTeamMember(id, data);
    if (!result) throw new Error(`Team member ${id} not found`);
    return result;
  });
}

export async function deleteTeamMember(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteTeamMember(id);
    if (!result) throw new Error(`Team member ${id} not found`);
    return result;
  });
}

export async function getUsers(): Promise<ApiResult<User[]>> {
  return mockApiCall(() => appStore.users);
}

export async function createUser(data: Omit<User, 'id' | 'createdAt'>): Promise<ApiResult<User>> {
  if (!data.name.trim()) return mockApiCall(() => { throw new Error('Name is required'); });
  if (!data.email.trim()) return mockApiCall(() => { throw new Error('Email is required'); });
  return mockApiCall(() => appStore.createUser(data));
}

export async function deleteUser(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteUser(id);
    if (!result) throw new Error(`User ${id} not found`);
    return result;
  });
}

export async function updateUser(id: string, data: Partial<User>): Promise<ApiResult<User>> {
  return mockApiCall(() => {
    const result = appStore.updateUser(id, data);
    if (!result) throw new Error(`User ${id} not found`);
    return result;
  });
}