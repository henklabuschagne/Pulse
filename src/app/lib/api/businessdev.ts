import { appStore, type BusinessDevOpportunity, type BusinessDevMetrics } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

export async function getOpportunities(): Promise<ApiResult<BusinessDevOpportunity[]>> {
  return mockApiCall(() => appStore.businessDevOpportunities);
}

export async function createOpportunity(data: Omit<BusinessDevOpportunity, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<BusinessDevOpportunity>> {
  if (!data.name.trim()) return errorResponse('VALIDATION_ERROR', 'Opportunity name is required');
  return mockApiCall(() => appStore.createBusinessDevOpp(data));
}

export async function updateOpportunity(id: string, data: Partial<BusinessDevOpportunity>): Promise<ApiResult<BusinessDevOpportunity>> {
  return mockApiCall(() => {
    const result = appStore.updateBusinessDevOpp(id, data);
    if (!result) throw new Error(`Opportunity ${id} not found`);
    return result;
  });
}

export async function deleteOpportunity(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteBusinessDevOpp(id);
    if (!result) throw new Error(`Opportunity ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<BusinessDevMetrics>> {
  return mockApiCall(() => appStore.businessDevMetrics);
}
