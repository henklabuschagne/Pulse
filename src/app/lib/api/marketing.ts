import { appStore, type MarketingCampaign, type MarketingMetrics } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

export async function getCampaigns(): Promise<ApiResult<MarketingCampaign[]>> {
  return mockApiCall(() => appStore.marketingCampaigns);
}

export async function createCampaign(data: Omit<MarketingCampaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<MarketingCampaign>> {
  if (!data.name.trim()) return errorResponse('VALIDATION_ERROR', 'Campaign name is required');
  return mockApiCall(() => appStore.createMarketingCampaign(data));
}

export async function updateCampaign(id: string, data: Partial<MarketingCampaign>): Promise<ApiResult<MarketingCampaign>> {
  return mockApiCall(() => {
    const result = appStore.updateMarketingCampaign(id, data);
    if (!result) throw new Error(`Campaign ${id} not found`);
    return result;
  });
}

export async function deleteCampaign(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteMarketingCampaign(id);
    if (!result) throw new Error(`Campaign ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<MarketingMetrics>> {
  return mockApiCall(() => appStore.marketingMetrics);
}
