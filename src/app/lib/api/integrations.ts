import { appStore, type Integration } from '../appStore';
import { mockApiCall } from './config';
import type { ApiResult } from './types';

export async function getIntegrations(): Promise<ApiResult<Integration[]>> {
  return mockApiCall(() => appStore.integrations);
}

export async function updateIntegration(id: string, data: Partial<Integration>): Promise<ApiResult<Integration>> {
  return mockApiCall(() => {
    const result = appStore.updateIntegration(id, data);
    if (!result) throw new Error(`Integration ${id} not found`);
    return result;
  });
}

export async function syncIntegration(id: string): Promise<ApiResult<{ lastSync: string }>> {
  return mockApiCall(() => {
    const result = appStore.updateIntegration(id, { lastSync: new Date().toISOString(), status: 'connected' });
    if (!result) throw new Error(`Integration ${id} not found`);
    return { lastSync: result.lastSync! };
  });
}

export async function testConnection(id: string): Promise<ApiResult<{ connected: boolean; message: string }>> {
  return mockApiCall(() => ({ connected: true, message: 'Connection successful' }));
}
