import { useState, useEffect, useMemo } from 'react';
import { appStore, type Slice } from '../lib/appStore';
import { api } from '../lib/api';

export function useAppStore(...subscribeTo: Slice[]) {
  // Force re-render when subscribed slices change
  const [, bump] = useState(0);

  useEffect(() => {
    const unsubscribes = subscribeTo.map(slice =>
      appStore.subscribe(slice, () => bump(v => v + 1))
    );
    return () => unsubscribes.forEach(unsub => unsub());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscribeTo.join(',')]);

  // ─── Reactive State ──────────────────────────────────
  const currentUser = appStore.currentUser;
  const users = appStore.users;
  const teams = appStore.teams;
  const teamMembers = appStore.teamMembers;
  const supportTickets = appStore.supportTickets;
  const projects = appStore.projects;
  const clients = appStore.clients;
  const builds = appStore.builds;
  const qualityScores = appStore.qualityScores;
  const qualityRecommendations = appStore.qualityRecommendations;
  const salesDeals = appStore.salesDeals;
  const salesMetrics = appStore.salesMetrics;
  const marketingCampaigns = appStore.marketingCampaigns;
  const marketingMetrics = appStore.marketingMetrics;
  const businessDevOpportunities = appStore.businessDevOpportunities;
  const businessDevMetrics = appStore.businessDevMetrics;
  const meetings = appStore.meetings;
  const notes = appStore.notes;
  const tasks = appStore.tasks;
  const actionPoints = appStore.actionPoints;
  const integrations = appStore.integrations;
  const billingInvoices = appStore.billingInvoices;
  const billingMetrics = appStore.billingMetrics;
  const employeeUtilization = appStore.employeeUtilization;
  const clientBillability = appStore.clientBillability;
  const unbillableCategories = appStore.unbillableCategories;
  const billingInsights = appStore.billingInsights;
  const notifications = appStore.notifications;
  const preferences = appStore.preferences;
  const activityLog = appStore.activityLog;
  const unreadNotificationCount = appStore.unreadNotificationCount;

  // ─── Sync Read Helpers ───────────────────────────────
  const reads = useMemo(() => ({
    getTeamById: (id: string) => appStore.getTeamById(id),
    getTeamColor: (teamId: string) => appStore.getTeamColor(teamId),
    getTeamBgColorClass: (teamId: string) => appStore.getTeamBgColorClass(teamId),
    getTeamTextColorClass: (teamId: string) => appStore.getTeamTextColorClass(teamId),
    getTeamBorderColorClass: (teamId: string) => appStore.getTeamBorderColorClass(teamId),
    getTeamMembers: (teamId: string) => appStore.getTeamMembers(teamId),
    getUsersByRole: (role: Parameters<typeof appStore.getUsersByRole>[0]) => appStore.getUsersByRole(role),
    getTicketsByStatus: (status: Parameters<typeof appStore.getTicketsByStatus>[0]) => appStore.getTicketsByStatus(status),
    getProjectsByStatus: (status: Parameters<typeof appStore.getProjectsByStatus>[0]) => appStore.getProjectsByStatus(status),
    getClientsByStatus: (status: Parameters<typeof appStore.getClientsByStatus>[0]) => appStore.getClientsByStatus(status),
    getDealsByStage: (stage: Parameters<typeof appStore.getDealsByStage>[0]) => appStore.getDealsByStage(stage),
    getTasksByTeam: (teamId: string) => appStore.getTasksByTeam(teamId),
    getTasksByStatus: (status: string) => appStore.getTasksByStatus(status),
    getMeetingsByTeam: (teamId: string) => appStore.getMeetingsByTeam(teamId),
    generateTimeSeriesData: (days?: number) => appStore.generateTimeSeriesData(days),
    formatCurrency: (value: number, opts?: Parameters<typeof appStore.formatCurrency>[1]) => appStore.formatCurrency(value, opts),
    getCurrencySymbol: () => appStore.getCurrencySymbol(),
  }), []);

  // ─── Async Actions (routed through API layer) ───────
  const actions = useMemo(() => ({
    // Auth
    login: (data: Parameters<typeof api.auth.login>[0]) => api.auth.login(data),
    loginByRole: (role: Parameters<typeof api.auth.loginByRole>[0]) => api.auth.loginByRole(role),
    logout: () => api.auth.logout(),

    // Support
    getSupportMetrics: () => api.support.getMetrics(),
    getSupportTrends: (days?: number) => api.support.getTrends(days),
    createSupportTicket: (data: Parameters<typeof api.support.createTicket>[0]) => api.support.createTicket(data),
    updateSupportTicket: (...args: Parameters<typeof api.support.updateTicket>) => api.support.updateTicket(...args),
    deleteSupportTicket: (id: string) => api.support.deleteTicket(id),

    // Implementation
    getImplementationMetrics: () => api.implementation.getMetrics(),
    createProject: (data: Parameters<typeof api.implementation.createProject>[0]) => api.implementation.createProject(data),
    updateProject: (...args: Parameters<typeof api.implementation.updateProject>) => api.implementation.updateProject(...args),
    deleteProject: (id: string) => api.implementation.deleteProject(id),

    // Clients
    getClientMetrics: () => api.clients.getMetrics(),
    getIndustryDistribution: () => api.clients.getIndustryDistribution(),
    createClient: (data: Parameters<typeof api.clients.createClient>[0]) => api.clients.createClient(data),
    updateClient: (...args: Parameters<typeof api.clients.updateClient>) => api.clients.updateClient(...args),
    deleteClient: (id: string) => api.clients.deleteClient(id),

    // Product
    getProductMetrics: () => api.product.getMetrics(),
    deleteBuild: (id: string) => api.product.deleteBuild(id),

    // Quality
    getQualityMetrics: () => api.quality.getMetrics(),
    updateQualityScore: (...args: Parameters<typeof api.quality.updateScore>) => api.quality.updateScore(...args),
    createQualityRecommendation: (data: Parameters<typeof api.quality.createRecommendation>[0]) => api.quality.createRecommendation(data),
    updateQualityRecommendation: (...args: Parameters<typeof api.quality.updateRecommendation>) => api.quality.updateRecommendation(...args),
    deleteQualityRecommendation: (id: string) => api.quality.deleteRecommendation(id),

    // Sales
    getSalesMetrics: () => api.sales.getMetrics(),
    createSalesDeal: (data: Parameters<typeof api.sales.createDeal>[0]) => api.sales.createDeal(data),
    updateSalesDeal: (...args: Parameters<typeof api.sales.updateDeal>) => api.sales.updateDeal(...args),
    deleteSalesDeal: (id: string) => api.sales.deleteDeal(id),

    // Marketing
    getMarketingMetrics: () => api.marketing.getMetrics(),
    createMarketingCampaign: (data: Parameters<typeof api.marketing.createCampaign>[0]) => api.marketing.createCampaign(data),
    updateMarketingCampaign: (...args: Parameters<typeof api.marketing.updateCampaign>) => api.marketing.updateCampaign(...args),
    deleteMarketingCampaign: (id: string) => api.marketing.deleteCampaign(id),

    // Business Dev
    getBusinessDevMetrics: () => api.businessdev.getMetrics(),
    createBusinessDevOpp: (data: Parameters<typeof api.businessdev.createOpportunity>[0]) => api.businessdev.createOpportunity(data),
    updateBusinessDevOpp: (...args: Parameters<typeof api.businessdev.updateOpportunity>) => api.businessdev.updateOpportunity(...args),
    deleteBusinessDevOpp: (id: string) => api.businessdev.deleteOpportunity(id),

    // Notes & Meetings
    getMeetingMetrics: () => api.notes.getMeetingMetrics(),
    createMeeting: (data: Parameters<typeof api.notes.createMeeting>[0]) => api.notes.createMeeting(data),
    updateMeeting: (...args: Parameters<typeof api.notes.updateMeeting>) => api.notes.updateMeeting(...args),
    deleteMeeting: (id: number) => api.notes.deleteMeeting(id),
    createNote: (data: Parameters<typeof api.notes.createNote>[0]) => api.notes.createNote(data),
    updateNote: (...args: Parameters<typeof api.notes.updateNote>) => api.notes.updateNote(...args),
    deleteNote: (id: number) => api.notes.deleteNote(id),
    enhanceNote: (...args: Parameters<typeof api.notes.enhanceNote>) => api.notes.enhanceNote(...args),
    extractActions: (noteId: string) => api.notes.extractActions(noteId),
    createTask: (data: Parameters<typeof api.notes.createTask>[0]) => api.notes.createTask(data),
    updateTask: (...args: Parameters<typeof api.notes.updateTask>) => api.notes.updateTask(...args),
    deleteTask: (id: number) => api.notes.deleteTask(id),
    createActionPoint: (data: Parameters<typeof api.notes.createActionPoint>[0]) => api.notes.createActionPoint(data),
    updateActionPoint: (...args: Parameters<typeof api.notes.updateActionPoint>) => api.notes.updateActionPoint(...args),
    deleteActionPoint: (id: number) => api.notes.deleteActionPoint(id),

    // Integrations
    updateIntegration: (...args: Parameters<typeof api.integrations.updateIntegration>) => api.integrations.updateIntegration(...args),
    syncIntegration: (id: string) => api.integrations.syncIntegration(id),
    testConnection: (id: string) => api.integrations.testConnection(id),

    // Billing
    getBillingMetrics: () => api.billing.getMetrics(),
    createInvoice: (data: Parameters<typeof api.billing.createInvoice>[0]) => api.billing.createInvoice(data),
    updateInvoice: (...args: Parameters<typeof api.billing.updateInvoice>) => api.billing.updateInvoice(...args),
    deleteInvoice: (id: string) => api.billing.deleteInvoice(id),

    // Employee Utilization
    getEmployeeUtilization: () => api.billing.getEmployeeUtilization(),
    createEmployeeUtilization: (data: Parameters<typeof api.billing.createEmployeeUtilization>[0]) => api.billing.createEmployeeUtilization(data),
    updateEmployeeUtilization: (...args: Parameters<typeof api.billing.updateEmployeeUtilization>) => api.billing.updateEmployeeUtilization(...args),
    deleteEmployeeUtilization: (id: string) => api.billing.deleteEmployeeUtilization(id),

    // Client Billability
    getClientBillability: () => api.billing.getClientBillability(),
    createClientBillability: (data: Parameters<typeof api.billing.createClientBillability>[0]) => api.billing.createClientBillability(data),
    updateClientBillability: (...args: Parameters<typeof api.billing.updateClientBillability>) => api.billing.updateClientBillability(...args),
    deleteClientBillability: (id: string) => api.billing.deleteClientBillability(id),

    // Unbillable Categories
    getUnbillableCategories: () => api.billing.getUnbillableCategories(),
    createUnbillableCategory: (data: Parameters<typeof api.billing.createUnbillableCategory>[0]) => api.billing.createUnbillableCategory(data),
    updateUnbillableCategory: (...args: Parameters<typeof api.billing.updateUnbillableCategory>) => api.billing.updateUnbillableCategory(...args),
    deleteUnbillableCategory: (id: string) => api.billing.deleteUnbillableCategory(id),

    // Billing Insights
    getBillingInsights: () => api.billing.getBillingInsights(),
    createBillingInsight: (data: Parameters<typeof api.billing.createBillingInsight>[0]) => api.billing.createBillingInsight(data),
    updateBillingInsight: (...args: Parameters<typeof api.billing.updateBillingInsight>) => api.billing.updateBillingInsight(...args),
    deleteBillingInsight: (id: string) => api.billing.deleteBillingInsight(id),

    // Teams
    createTeam: (data: Parameters<typeof api.teams.createTeam>[0]) => api.teams.createTeam(data),
    updateTeam: (...args: Parameters<typeof api.teams.updateTeam>) => api.teams.updateTeam(...args),
    deleteTeam: (id: string) => api.teams.deleteTeam(id),
    getTeamMembers: (teamId?: string) => api.teams.getTeamMembers(teamId),
    createTeamMember: (data: Parameters<typeof api.teams.createTeamMember>[0]) => api.teams.createTeamMember(data),
    updateTeamMember: (...args: Parameters<typeof api.teams.updateTeamMember>) => api.teams.updateTeamMember(...args),
    deleteTeamMember: (id: string) => api.teams.deleteTeamMember(id),
    createUser: (data: Parameters<typeof api.teams.createUser>[0]) => api.teams.createUser(data),
    updateUser: (...args: Parameters<typeof api.teams.updateUser>) => api.teams.updateUser(...args),
    deleteUser: (id: string) => api.teams.deleteUser(id),

    // Notifications
    markNotificationRead: (id: string) => api.notifications.markRead(id),
    markAllNotificationsRead: () => api.notifications.markAllRead(),
    deleteNotification: (id: string) => api.notifications.deleteNotification(id),

    // Preferences
    updatePreferences: (data: Parameters<typeof api.preferences.updatePreferences>[0]) => api.preferences.updatePreferences(data),

    // Pulse
    getPulseOverview: () => api.pulse.getOverview(),
    getActivityTrends: (days?: number) => api.pulse.getActivityTrends(days),
    getDepartmentHealth: () => api.pulse.getDepartmentHealth(),

    // Reset
    resetToDefaults: () => { appStore.resetToDefaults(); },
  }), []);

  return {
    // Reactive state
    currentUser,
    users,
    teams,
    teamMembers,
    supportTickets,
    projects,
    clients,
    builds,
    qualityScores,
    qualityRecommendations,
    salesDeals,
    salesMetrics,
    marketingCampaigns,
    marketingMetrics,
    businessDevOpportunities,
    businessDevMetrics,
    meetings,
    notes,
    tasks,
    actionPoints,
    integrations,
    billingInvoices,
    billingMetrics,
    employeeUtilization,
    clientBillability,
    unbillableCategories,
    billingInsights,
    notifications,
    preferences,
    activityLog,
    unreadNotificationCount,
    // Sync reads
    reads,
    // Async writes
    actions,
  };
}