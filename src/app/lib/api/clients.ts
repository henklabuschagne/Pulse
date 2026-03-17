import { appStore, type Client } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

export async function getClients(): Promise<ApiResult<Client[]>> {
  return mockApiCall(() => appStore.clients);
}

export async function createClient(data: Omit<Client, 'id' | 'clientId' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<Client>> {
  if (!data.name.trim()) return errorResponse('VALIDATION_ERROR', 'Client name is required');
  return mockApiCall(() => appStore.createClient(data));
}

export async function updateClient(id: string, data: Partial<Client>): Promise<ApiResult<Client>> {
  return mockApiCall(() => {
    const result = appStore.updateClient(id, data);
    if (!result) throw new Error(`Client ${id} not found`);
    return result;
  });
}

export async function deleteClient(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteClient(id);
    if (!result) throw new Error(`Client ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<{
  activeClients: number; inactiveClients: number; prospectClients: number; totalValue: number;
  avgSatisfaction: number; newClientsThisMonth: number; churnRate: number; retentionRate: number;
}>> {
  return mockApiCall(() => {
    const cls = appStore.clients;
    const active = cls.filter(c => c.status === 'Active');
    return {
      activeClients: active.length,
      inactiveClients: cls.filter(c => c.status === 'Inactive').length,
      prospectClients: cls.filter(c => c.status === 'Prospect').length,
      totalValue: cls.reduce((a, c) => a + c.value, 0),
      avgSatisfaction: Math.round(active.reduce((a, c) => a + c.satisfaction, 0) / (active.length || 1)),
      newClientsThisMonth: 3,
      churnRate: 2.5,
      retentionRate: 97.5,
    };
  });
}

export async function getIndustryDistribution(): Promise<ApiResult<Array<{ industry: string; count: number; percentage: number }>>> {
  return mockApiCall(() => {
    const cls = appStore.clients;
    const dist: Record<string, number> = {};
    cls.forEach(c => { dist[c.industry] = (dist[c.industry] || 0) + 1; });
    return Object.entries(dist).map(([industry, count]) => ({
      industry,
      count,
      percentage: Math.round((count / cls.length) * 100),
    }));
  });
}
