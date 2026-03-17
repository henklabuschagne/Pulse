import { appStore } from '../appStore';
import { mockApiCall } from './config';
import type { ApiResult } from './types';

export async function getOverview(): Promise<ApiResult<{
  metrics: {
    openTickets: number; openTicketsChange: number;
    activeProjects: number; activeProjectsChange: number;
    activeClients: number; activeClientsChange: number;
    buildSuccessRate: number; buildSuccessRateChange: number;
  };
  departmentHealth: Array<{ department: string; score: number; health: string; trend?: string; issues?: number }>;
  recentActivity: Array<{ id: string; type: string; message: string; timestamp: string; severity: string }>;
  integrationStatus: Array<{ integrationId: string; name: string; type: string; status: string; lastSync?: string; health: string }>;
}>> {
  return mockApiCall(() => {
    const tickets = appStore.supportTickets;
    const projects = appStore.projects;
    const cls = appStore.clients;
    const blds = appStore.builds;
    const successRate = Math.round((blds.filter(b => b.status === 'Success').length / (blds.length || 1)) * 100);

    return {
      metrics: {
        openTickets: tickets.filter(t => t.status === 'Open').length,
        openTicketsChange: -12,
        activeProjects: projects.filter(p => p.status === 'InProgress').length,
        activeProjectsChange: 8,
        activeClients: cls.filter(c => c.status === 'Active').length,
        activeClientsChange: 5,
        buildSuccessRate: successRate,
        buildSuccessRateChange: 3,
      },
      departmentHealth: [
        { department: 'Support', score: 87, health: 'Good', trend: 'Improving', issues: 3 },
        { department: 'Implementation', score: 92, health: 'Excellent', trend: 'Stable', issues: 1 },
        { department: 'Client Management', score: 90, health: 'Excellent', trend: 'Improving', issues: 2 },
        { department: 'Product', score: 85, health: 'Good', trend: 'Stable', issues: 5 },
        { department: 'Quality', score: 88, health: 'Good', trend: 'Improving', issues: 4 },
        { department: 'Sales', score: 78, health: 'Fair', trend: 'Improving', issues: 3 },
        { department: 'Marketing', score: 82, health: 'Good', trend: 'Stable', issues: 2 },
        { department: 'Business Development', score: 75, health: 'Fair', trend: 'Improving', issues: 2 },
      ],
      recentActivity: appStore.activityLog.slice(0, 10).map(a => ({
        id: a.id,
        type: a.domain.charAt(0).toUpperCase() + a.domain.slice(1),
        message: a.description,
        timestamp: a.timestamp,
        severity: a.type === 'create' ? 'Info' : a.type === 'delete' ? 'Warning' : 'Success',
      })),
      integrationStatus: appStore.integrations.map(i => ({
        integrationId: i.id,
        name: i.name,
        type: i.type,
        status: i.status.charAt(0).toUpperCase() + i.status.slice(1),
        lastSync: i.lastSync,
        health: i.status === 'connected' ? 'Healthy' : i.status === 'error' ? 'Error' : 'Warning',
      })),
    };
  });
}

export async function getActivityTrends(days: number = 14): Promise<ApiResult<Array<{
  date: string; tickets: number; ticketsResolved: number; projects: number; builds: number; clients: number;
}>>> {
  return mockApiCall(() => {
    const data = appStore.generateTimeSeriesData(days);
    return data.map(d => ({
      date: d.date,
      tickets: d.tickets,
      ticketsResolved: d.resolved,
      projects: d.projects,
      builds: d.builds,
      clients: d.clients,
    }));
  });
}

export async function getDepartmentHealth(): Promise<ApiResult<Array<{
  department: string; score: number; health: string; trend?: string; issues?: number;
}>>> {
  return mockApiCall(() => [
    { department: 'Support', score: 87, health: 'Good', trend: 'Improving', issues: 3 },
    { department: 'Implementation', score: 92, health: 'Excellent', trend: 'Stable', issues: 1 },
    { department: 'Client Management', score: 90, health: 'Excellent', trend: 'Improving', issues: 2 },
    { department: 'Product', score: 85, health: 'Good', trend: 'Stable', issues: 5 },
    { department: 'Quality', score: 88, health: 'Good', trend: 'Improving', issues: 4 },
    { department: 'Sales', score: 78, health: 'Fair', trend: 'Improving', issues: 3 },
    { department: 'Marketing', score: 82, health: 'Good', trend: 'Stable', issues: 2 },
    { department: 'Business Development', score: 75, health: 'Fair', trend: 'Improving', issues: 2 },
  ]);
}
