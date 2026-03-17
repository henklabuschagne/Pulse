import { appStore, type ActivityLogEntry } from '../appStore';
import { mockApiCall } from './config';
import type { ApiResult } from './types';

export async function getActivity(): Promise<ApiResult<ActivityLogEntry[]>> {
  return mockApiCall(() => appStore.activityLog);
}

export async function addActivity(data: Omit<ActivityLogEntry, 'id' | 'timestamp'>): Promise<ApiResult<ActivityLogEntry>> {
  return mockApiCall(() => appStore.addActivity(data));
}
