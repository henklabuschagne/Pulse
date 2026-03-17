import { appStore, type SalesDeal, type SalesMetrics } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

export async function getDeals(): Promise<ApiResult<SalesDeal[]>> {
  return mockApiCall(() => appStore.salesDeals);
}

export async function createDeal(data: Omit<SalesDeal, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<SalesDeal>> {
  if (!data.name.trim()) return errorResponse('VALIDATION_ERROR', 'Deal name is required');
  return mockApiCall(() => appStore.createSalesDeal(data));
}

export async function updateDeal(id: string, data: Partial<SalesDeal>): Promise<ApiResult<SalesDeal>> {
  return mockApiCall(() => {
    const result = appStore.updateSalesDeal(id, data);
    if (!result) throw new Error(`Deal ${id} not found`);
    return result;
  });
}

export async function deleteDeal(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteSalesDeal(id);
    if (!result) throw new Error(`Deal ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<SalesMetrics>> {
  return mockApiCall(() => appStore.salesMetrics);
}
