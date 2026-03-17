import { appStore, type UserPreferences } from '../appStore';
import { mockApiCall } from './config';
import type { ApiResult } from './types';

export async function getPreferences(): Promise<ApiResult<UserPreferences>> {
  return mockApiCall(() => appStore.preferences);
}

export async function updatePreferences(data: Partial<UserPreferences>): Promise<ApiResult<UserPreferences>> {
  return mockApiCall(() => appStore.updatePreferences(data));
}
