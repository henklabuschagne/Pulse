import { appStore, type SupportTicket } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

export async function getTickets(): Promise<ApiResult<SupportTicket[]>> {
  return mockApiCall(() => appStore.supportTickets);
}

export async function createTicket(data: Omit<SupportTicket, 'id' | 'ticketId' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<SupportTicket>> {
  if (!data.title.trim()) return errorResponse('VALIDATION_ERROR', 'Title is required');
  return mockApiCall(() => appStore.createSupportTicket(data));
}

export async function updateTicket(id: string, data: Partial<SupportTicket>): Promise<ApiResult<SupportTicket>> {
  return mockApiCall(() => {
    const result = appStore.updateSupportTicket(id, data);
    if (!result) throw new Error(`Ticket ${id} not found`);
    return result;
  });
}

export async function deleteTicket(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteSupportTicket(id);
    if (!result) throw new Error(`Ticket ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<{
  openTickets: number; inProgressTickets: number; resolvedTickets: number; closedTickets: number;
  avgResponseTime: number; avgResolutionTime: number; customerSatisfaction: number; slaCompliance: number;
}>> {
  return mockApiCall(() => {
    const tickets = appStore.supportTickets;
    return {
      openTickets: tickets.filter(t => t.status === 'Open').length,
      inProgressTickets: tickets.filter(t => t.status === 'InProgress').length,
      resolvedTickets: tickets.filter(t => t.status === 'Resolved').length,
      closedTickets: tickets.filter(t => t.status === 'Closed').length,
      avgResponseTime: Math.round(tickets.reduce((acc, t) => acc + (t.responseTime || 0), 0) / (tickets.length || 1)),
      avgResolutionTime: 240,
      customerSatisfaction: 87,
      slaCompliance: 92,
    };
  });
}

export async function getTrends(days: number = 14): Promise<ApiResult<Array<{ date: string; ticketsCreated: number; ticketsResolved: number; ticketsClosed: number; avgResponseTime: number }>>> {
  return mockApiCall(() => {
    const data = appStore.generateTimeSeriesData(days);
    return data.map(d => ({
      date: d.date,
      ticketsCreated: d.tickets,
      ticketsResolved: d.resolved,
      ticketsClosed: Math.floor(d.resolved * 0.8),
      avgResponseTime: Math.floor(Math.random() * 60) + 40,
    }));
  });
}
