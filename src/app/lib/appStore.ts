// ─── Centralized Data Store ────────────────────────────
// All application state, CRUD methods, computed getters, pub/sub
// Components NEVER import this directly (except type imports).
// Only the API layer and useAppStore hook import this.

// ─── Type Definitions ──────────────────────────────────

export type UserRole = 'admin' | 'team-lead' | 'specialist' | 'consultant';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  teamId?: string;
  department?: string;
  avatar?: string;
  permissions: DashboardPermissions;
  createdAt: string;
  lastLogin?: string;
}

export interface DashboardPermissions {
  pulse: boolean;
  billing: boolean;
  import: boolean;
  support: boolean;
  implementation: boolean;
  clientManagement: boolean;
  product: boolean;
  qualityControl: boolean;
  meetings: boolean;
  tasks: boolean;
  sales: boolean;
  marketing: boolean;
  businessDev: boolean;
}

export interface TeamConfig {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  icon: string;
  description: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  teamId: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'on-leave';
  joinedAt: string;
}

export interface SupportTicket {
  id: string;
  ticketId: string;
  title: string;
  description?: string;
  status: 'Open' | 'InProgress' | 'Resolved' | 'Closed';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  assigneeId?: string;
  assigneeName?: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  category?: string;
  responseTime?: number;
  resolutionTime?: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
}

export interface Project {
  id: string;
  projectId: string;
  name: string;
  clientId: string;
  clientName: string;
  status: 'Planning' | 'InProgress' | 'Review' | 'Completed' | 'OnHold';
  progress: number;
  budget: number;
  spent: number;
  startDate: string;
  deadline: string;
  teamMembers?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  clientId: string;
  name: string;
  industry: string;
  status: 'Active' | 'Inactive' | 'Prospect';
  value: number;
  satisfaction: number;
  contactName?: string;
  contactEmail?: string;
  phone?: string;
  lastContactDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Build {
  id: string;
  buildId: string;
  buildNumber: number;
  status: 'Success' | 'Failed' | 'Running' | 'Cancelled';
  branch: string;
  commit: string;
  authorName: string;
  authorEmail: string;
  duration: number;
  queueTime: number;
  startTime: string;
  finishTime: string;
  repository: string;
  buildDefinitionName: string;
  createdAt: string;
}

export interface QualityScore {
  id: string;
  category: string;
  score: number;
  target: number;
  issues: number;
  criticalIssues: number;
  trend: 'Improving' | 'Stable' | 'Declining';
  lastUpdated: string;
  overallScore?: number;
  testCoverage?: number;
  codeQuality?: number;
  performanceScore?: number;
  securityScore?: number;
  bugDensity?: number;
}

export interface QualityRecommendation {
  id: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  title: string;
  description: string;
  projectName: string;
  assignedTo: string;
  actionItems: string[];
  estimatedImpact: number;
  priority: number;
  status: 'Open' | 'InProgress' | 'Resolved' | 'Dismissed';
  createdAt: string;
  updatedAt: string;
}

export interface SalesDeal {
  id: string;
  name: string;
  clientName: string;
  value: number;
  stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
  probability: number;
  assigneeId: string;
  assigneeName: string;
  expectedCloseDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface SalesMetrics {
  totalRevenue: number;
  revenueChange: number;
  totalDeals: number;
  wonDeals: number;
  lostDeals: number;
  avgDealSize: number;
  conversionRate: number;
  pipelineValue: number;
  quotaAttainment: number;
  newLeads: number;
  meetingsScheduled: number;
  proposalsSent: number;
}

export interface MarketingCampaign {
  id: string;
  name: string;
  type: 'Email' | 'Social' | 'PPC' | 'Content' | 'Event' | 'SEO';
  status: 'Draft' | 'Active' | 'Paused' | 'Completed';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  roi: number;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface MarketingMetrics {
  totalLeads: number;
  leadsChange: number;
  websiteTraffic: number;
  trafficChange: number;
  conversionRate: number;
  conversionChange: number;
  socialEngagement: number;
  socialChange: number;
  emailOpenRate: number;
  emailClickRate: number;
  contentPublished: number;
  activeCampaigns: number;
  totalBudget: number;
  totalSpent: number;
}

export interface BusinessDevOpportunity {
  id: string;
  name: string;
  partnerName: string;
  type: 'Partnership' | 'Acquisition' | 'JointVenture' | 'Reseller' | 'Integration';
  status: 'Identified' | 'Evaluating' | 'InDiscussion' | 'Negotiation' | 'Closed' | 'Declined';
  potentialValue: number;
  probability: number;
  leadName: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessDevMetrics {
  totalOpportunities: number;
  activeOpportunities: number;
  closedOpportunities: number;
  pipelineValue: number;
  partnerships: number;
  newPartnerships: number;
  avgDealTime: number;
  successRate: number;
  revenueFromPartners: number;
  revenueChange: number;
}

export interface Meeting {
  id: number;
  meetingId: string;
  title: string;
  description: string;
  meetingDate: string;
  duration: number;
  type: string;
  status: string;
  location: string | null;
  isVirtual: boolean;
  meetingLink: string | null;
  agenda: string;
  attendeeNames: string;
  teamId: string;
  teamName: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  totalNotes: number;
  totalTasks: number;
  totalActionPoints: number;
}

export interface Note {
  id: number;
  noteId: string;
  meetingId: string | null;
  title: string;
  content: string;
  type: string;
  tags: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  isAiEnhanced: boolean;
  aiSummary: string | null;
}

export interface Task {
  id: number;
  taskId: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  assigneeId: string;
  assigneeName: string;
  meetingId: string | null;
  dueDate: string;
  completedDate: string | null;
  teamId: string;
  teamName: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActionPoint {
  id: number;
  actionPointId: string;
  meetingId: string;
  description: string;
  priority: string;
  status: string;
  assigneeId: string;
  assigneeName: string;
  dueDate: string;
  completedDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Integration {
  id: string;
  name: string;
  type: 'zoho' | 'avaza' | 'onepage' | 'devops' | 'azure';
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
  config?: Record<string, any>;
}

export interface BillingInvoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  amount: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Cancelled';
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  items: { description: string; quantity: number; rate: number; amount: number }[];
  createdAt: string;
}

export interface BillingMetrics {
  totalRevenue: number;
  revenueChange: number;
  outstandingAmount: number;
  overdueAmount: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  avgPaymentDays: number;
  monthlyRecurring: number;
}

export interface EmployeeUtilization {
  id: string;
  name: string;
  teamId: string;
  teamName: string;
  teamColor: string;
  billableHours: number;
  unbillableHours: number;
  totalHours: number;
  utilizationRate: number;
  revenueGenerated: number;
  trend: 'up' | 'down' | 'stable';
}

export interface UnbillableCategory {
  id: string;
  category: string;
  hours: number;
  percentage: number;
  color: string;
  recommendation?: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
}

export interface ClientBillability {
  id: string;
  name: string;
  billableHours: number;
  unbillableHours: number;
  billabilityRate: number;
  revenue: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
}

export interface BillingInsight {
  id: string;
  type: 'opportunity' | 'risk' | 'recommendation' | 'success';
  title: string;
  description: string;
  impact: string;
  action: string;
  priority: 'high' | 'medium' | 'low';
}

export interface AppNotification {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  isRead: boolean;
  timestamp: string;
  link?: string;
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'ZAR' | 'AUD' | 'CAD' | 'JPY' | 'CHF' | 'INR' | 'BRL';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
}

export const SUPPORTED_CURRENCIES: CurrencyConfig[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', locale: 'en-ZA' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', locale: 'pt-BR' },
];

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  defaultDashboard: string;
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  compactMode: boolean;
  currency: CurrencyCode;
}

export interface ActivityLogEntry {
  id: string;
  type: 'create' | 'update' | 'delete' | 'login' | 'logout' | 'sync' | 'export' | 'import';
  domain: string;
  title: string;
  description: string;
  userId: string;
  userName: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

// ─── Subscriber System ─────────────────────────────────
export type Slice =
  | 'auth' | 'users' | 'teams' | 'teamMembers'
  | 'support' | 'projects' | 'clients' | 'builds'
  | 'quality' | 'qualityRecommendations'
  | 'sales' | 'salesMetrics'
  | 'marketing' | 'marketingMetrics'
  | 'businessDev' | 'businessDevMetrics'
  | 'meetings' | 'notes' | 'tasks' | 'actionPoints'
  | 'integrations' | 'billing' | 'billingMetrics' | 'utilization'
  | 'notifications' | 'preferences' | 'activity';

type Listener = () => void;

const sliceNames: Slice[] = [
  'auth', 'users', 'teams', 'teamMembers',
  'support', 'projects', 'clients', 'builds',
  'quality', 'qualityRecommendations',
  'sales', 'salesMetrics',
  'marketing', 'marketingMetrics',
  'businessDev', 'businessDevMetrics',
  'meetings', 'notes', 'tasks', 'actionPoints',
  'integrations', 'billing', 'billingMetrics', 'utilization',
  'notifications', 'preferences', 'activity',
];

const subscribers: Record<Slice, Set<Listener>> = {} as any;
sliceNames.forEach(s => { subscribers[s] = new Set(); });

function notify(slice: Slice) {
  persistSlice(slice);
  subscribers[slice].forEach(fn => fn());
}

// ─── localStorage Persistence ──────────────────────────
const STORAGE_PREFIX = 'bipulse_';

function persistSlice(slice: Slice) {
  try {
    const data = getSliceData(slice);
    if (data !== undefined) {
      localStorage.setItem(STORAGE_PREFIX + slice, JSON.stringify(data));
    }
  } catch (e) {
    console.warn(`Failed to persist slice "${slice}":`, e);
  }
}

function hydrateSlice<T>(slice: Slice, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + slice);
    if (raw) {
      return JSON.parse(raw, dateReviver);
    }
  } catch (e) {
    console.warn(`Failed to hydrate slice "${slice}":`, e);
  }
  return fallback;
}

function dateReviver(_key: string, value: any): any {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
    return value; // keep as ISO string
  }
  return value;
}

function getSliceData(slice: Slice): any {
  const map: Record<Slice, any> = {
    auth: currentUser,
    users: users,
    teams: teams,
    teamMembers: teamMembers,
    support: supportTickets,
    projects: projects,
    clients: clients,
    builds: builds,
    quality: qualityScores,
    qualityRecommendations: qualityRecommendations,
    sales: salesDeals,
    salesMetrics: salesMetricsData,
    marketing: marketingCampaigns,
    marketingMetrics: marketingMetricsData,
    businessDev: businessDevOpportunities,
    businessDevMetrics: businessDevMetricsData,
    meetings: meetings,
    notes: notes,
    tasks: tasks,
    actionPoints: actionPoints,
    integrations: integrations,
    billing: billingInvoices,
    billingMetrics: billingMetricsData,
    utilization: { employeeUtilization, clientBillability, unbillableCategories, billingInsights },
    notifications: notifications,
    preferences: preferences,
    activity: activityLog,
  };
  return map[slice];
}

function clearAllPersistedData() {
  sliceNames.forEach(s => localStorage.removeItem(STORAGE_PREFIX + s));
}

// ─── ID Generator ──────────────────────────────────────
let idCounter = Date.now();
function generateId(): string {
  return (idCounter++).toString(36);
}

// ─── Default Seed Data ─────────────────────────────────

const DEFAULT_USERS: User[] = [
  {
    id: 'USR-001', name: 'Sarah Johnson', email: 'sarah@company.com', role: 'admin',
    department: 'Management', permissions: { pulse: true, billing: true, import: true, support: true, implementation: true, clientManagement: true, product: true, qualityControl: true, meetings: true, tasks: true, sales: true, marketing: true, businessDev: true },
    createdAt: '2025-01-15T09:00:00', lastLogin: '2026-03-06T08:30:00',
  },
  {
    id: 'USR-002', name: 'Michael Chen', email: 'michael@company.com', role: 'team-lead',
    teamId: 'product', department: 'Engineering', permissions: { pulse: true, billing: false, import: true, support: true, implementation: true, clientManagement: true, product: true, qualityControl: true, meetings: true, tasks: true, sales: false, marketing: false, businessDev: false },
    createdAt: '2025-02-01T09:00:00', lastLogin: '2026-03-06T09:00:00',
  },
  {
    id: 'USR-003', name: 'Emily Rodriguez', email: 'emily@company.com', role: 'team-lead',
    teamId: 'support', department: 'Support', permissions: { pulse: true, billing: false, import: false, support: true, implementation: true, clientManagement: true, product: false, qualityControl: true, meetings: true, tasks: true, sales: false, marketing: false, businessDev: false },
    createdAt: '2025-02-15T09:00:00', lastLogin: '2026-03-05T17:00:00',
  },
  {
    id: 'USR-004', name: 'David Kim', email: 'david@company.com', role: 'specialist',
    teamId: 'product', department: 'Design', permissions: { pulse: true, billing: false, import: false, support: true, implementation: true, clientManagement: true, product: true, qualityControl: true, meetings: true, tasks: true, sales: false, marketing: false, businessDev: false },
    createdAt: '2025-03-01T09:00:00', lastLogin: '2026-03-06T10:00:00',
  },
  {
    id: 'USR-005', name: 'Jessica Williams', email: 'jessica@company.com', role: 'team-lead',
    teamId: 'quality', department: 'QA', permissions: { pulse: true, billing: false, import: false, support: true, implementation: true, clientManagement: false, product: true, qualityControl: true, meetings: true, tasks: true, sales: false, marketing: false, businessDev: false },
    createdAt: '2025-03-15T09:00:00', lastLogin: '2026-03-05T16:00:00',
  },
  {
    id: 'USR-006', name: 'Robert Taylor', email: 'robert@company.com', role: 'specialist',
    teamId: 'implementation', department: 'Implementation', permissions: { pulse: true, billing: false, import: false, support: false, implementation: true, clientManagement: true, product: false, qualityControl: false, meetings: true, tasks: true, sales: false, marketing: false, businessDev: false },
    createdAt: '2025-04-01T09:00:00', lastLogin: '2026-03-06T07:45:00',
  },
  {
    id: 'USR-007', name: 'Amanda Foster', email: 'amanda@company.com', role: 'team-lead',
    teamId: 'sales', department: 'Sales', permissions: { pulse: true, billing: true, import: false, support: false, implementation: false, clientManagement: true, product: false, qualityControl: false, meetings: true, tasks: true, sales: true, marketing: true, businessDev: true },
    createdAt: '2025-04-15T09:00:00', lastLogin: '2026-03-06T08:00:00',
  },
  {
    id: 'USR-008', name: 'Chris Martinez', email: 'chris@company.com', role: 'consultant',
    teamId: 'support', department: 'Support', permissions: { pulse: true, billing: false, import: false, support: true, implementation: false, clientManagement: true, product: false, qualityControl: false, meetings: true, tasks: false, sales: false, marketing: false, businessDev: false },
    createdAt: '2025-05-01T09:00:00', lastLogin: '2026-03-05T14:00:00',
  },
  {
    id: 'USR-009', name: 'Lisa Park', email: 'lisa@company.com', role: 'team-lead',
    teamId: 'marketing', department: 'Marketing', permissions: { pulse: true, billing: false, import: false, support: false, implementation: false, clientManagement: false, product: false, qualityControl: false, meetings: true, tasks: true, sales: false, marketing: true, businessDev: true },
    createdAt: '2025-05-15T09:00:00', lastLogin: '2026-03-06T09:15:00',
  },
  {
    id: 'USR-010', name: 'James Wilson', email: 'james@company.com', role: 'team-lead',
    teamId: 'business-dev', department: 'Business Development', permissions: { pulse: true, billing: false, import: false, support: false, implementation: false, clientManagement: true, product: false, qualityControl: false, meetings: true, tasks: true, sales: true, marketing: false, businessDev: true },
    createdAt: '2025-06-01T09:00:00', lastLogin: '2026-03-06T08:45:00',
  },
  {
    id: 'USR-011', name: 'Karen Thompson', email: 'karen@company.com', role: 'team-lead',
    teamId: 'client-management', department: 'Client Services', permissions: { pulse: true, billing: true, import: false, support: true, implementation: true, clientManagement: true, product: false, qualityControl: false, meetings: true, tasks: true, sales: false, marketing: false, businessDev: false },
    createdAt: '2025-06-15T09:00:00', lastLogin: '2026-03-05T18:00:00',
  },
  {
    id: 'USR-012', name: 'Tom Anderson', email: 'tom@company.com', role: 'team-lead',
    teamId: 'implementation', department: 'Implementation', permissions: { pulse: true, billing: false, import: true, support: false, implementation: true, clientManagement: true, product: false, qualityControl: true, meetings: true, tasks: true, sales: false, marketing: false, businessDev: false },
    createdAt: '2025-07-01T09:00:00', lastLogin: '2026-03-06T07:30:00',
  },
];

const DEFAULT_TEAMS: TeamConfig[] = [
  { id: 'support', name: 'Support', color: '#3B82F6', bgColor: 'bg-blue-100', textColor: 'text-blue-800', borderColor: 'border-blue-300', icon: 'Headphones', description: 'Customer support and helpdesk' },
  { id: 'implementation', name: 'Implementation', color: '#10B981', bgColor: 'bg-green-100', textColor: 'text-green-800', borderColor: 'border-green-300', icon: 'Briefcase', description: 'Client implementation and onboarding' },
  { id: 'client-management', name: 'Client Management', color: '#8B5CF6', bgColor: 'bg-purple-100', textColor: 'text-purple-800', borderColor: 'border-purple-300', icon: 'Users', description: 'Client relationship management' },
  { id: 'product', name: 'Product', color: '#F59E0B', bgColor: 'bg-amber-100', textColor: 'text-amber-800', borderColor: 'border-amber-300', icon: 'Code', description: 'Product development and engineering' },
  { id: 'quality', name: 'Quality Control', color: '#EF4444', bgColor: 'bg-red-100', textColor: 'text-red-800', borderColor: 'border-red-300', icon: 'CheckCircle', description: 'Quality assurance and testing' },
  { id: 'sales', name: 'Sales', color: '#EC4899', bgColor: 'bg-pink-100', textColor: 'text-pink-800', borderColor: 'border-pink-300', icon: 'TrendingUp', description: 'Sales and revenue generation' },
  { id: 'marketing', name: 'Marketing', color: '#06B6D4', bgColor: 'bg-cyan-100', textColor: 'text-cyan-800', borderColor: 'border-cyan-300', icon: 'Megaphone', description: 'Marketing and brand management' },
  { id: 'business-dev', name: 'Business Development', color: '#14B8A6', bgColor: 'bg-teal-100', textColor: 'text-teal-800', borderColor: 'border-teal-300', icon: 'Rocket', description: 'Business development and partnerships' },
];

const DEFAULT_TEAM_MEMBERS: TeamMember[] = [
  { id: 'TM-001', name: 'Emily Rodriguez', email: 'emily@company.com', role: 'Team Lead', teamId: 'support', status: 'active', joinedAt: '2025-02-15' },
  { id: 'TM-002', name: 'Chris Martinez', email: 'chris@company.com', role: 'Support Specialist', teamId: 'support', status: 'active', joinedAt: '2025-05-01' },
  { id: 'TM-003', name: 'Nina Patel', email: 'nina@company.com', role: 'Support Agent', teamId: 'support', status: 'active', joinedAt: '2025-08-01' },
  { id: 'TM-004', name: 'Tom Anderson', email: 'tom@company.com', role: 'Team Lead', teamId: 'implementation', status: 'active', joinedAt: '2025-07-01' },
  { id: 'TM-005', name: 'Robert Taylor', email: 'robert@company.com', role: 'Implementation Specialist', teamId: 'implementation', status: 'active', joinedAt: '2025-04-01' },
  { id: 'TM-006', name: 'Sophie Lee', email: 'sophie@company.com', role: 'Onboarding Coordinator', teamId: 'implementation', status: 'active', joinedAt: '2025-09-01' },
  { id: 'TM-007', name: 'Karen Thompson', email: 'karen@company.com', role: 'Team Lead', teamId: 'client-management', status: 'active', joinedAt: '2025-06-15' },
  { id: 'TM-008', name: 'Derek Morris', email: 'derek@company.com', role: 'Account Manager', teamId: 'client-management', status: 'active', joinedAt: '2025-08-15' },
  { id: 'TM-009', name: 'Michael Chen', email: 'michael@company.com', role: 'Team Lead', teamId: 'product', status: 'active', joinedAt: '2025-02-01' },
  { id: 'TM-010', name: 'David Kim', email: 'david@company.com', role: 'UX Designer', teamId: 'product', status: 'active', joinedAt: '2025-03-01' },
  { id: 'TM-011', name: 'Alex Russo', email: 'alex@company.com', role: 'Backend Developer', teamId: 'product', status: 'active', joinedAt: '2025-05-15' },
  { id: 'TM-012', name: 'Rachel Green', email: 'rachel@company.com', role: 'Frontend Developer', teamId: 'product', status: 'active', joinedAt: '2025-06-01' },
  { id: 'TM-013', name: 'Jessica Williams', email: 'jessica@company.com', role: 'Team Lead', teamId: 'quality', status: 'active', joinedAt: '2025-03-15' },
  { id: 'TM-014', name: 'Mark Stevens', email: 'mark@company.com', role: 'QA Engineer', teamId: 'quality', status: 'active', joinedAt: '2025-07-01' },
  { id: 'TM-015', name: 'Amanda Foster', email: 'amanda@company.com', role: 'Team Lead', teamId: 'sales', status: 'active', joinedAt: '2025-04-15' },
  { id: 'TM-016', name: 'Ryan Brooks', email: 'ryan@company.com', role: 'Sales Executive', teamId: 'sales', status: 'active', joinedAt: '2025-08-01' },
  { id: 'TM-017', name: 'Dana White', email: 'dana@company.com', role: 'Account Executive', teamId: 'sales', status: 'active', joinedAt: '2025-09-15' },
  { id: 'TM-018', name: 'Lisa Park', email: 'lisa@company.com', role: 'Team Lead', teamId: 'marketing', status: 'active', joinedAt: '2025-05-15' },
  { id: 'TM-019', name: 'Kevin Nguyen', email: 'kevin@company.com', role: 'Content Strategist', teamId: 'marketing', status: 'active', joinedAt: '2025-07-15' },
  { id: 'TM-020', name: 'Megan Fox', email: 'megan@company.com', role: 'Digital Marketing Specialist', teamId: 'marketing', status: 'active', joinedAt: '2025-10-01' },
  { id: 'TM-021', name: 'James Wilson', email: 'james@company.com', role: 'Team Lead', teamId: 'business-dev', status: 'active', joinedAt: '2025-06-01' },
  { id: 'TM-022', name: 'Patricia Hayes', email: 'patricia@company.com', role: 'Business Development Rep', teamId: 'business-dev', status: 'active', joinedAt: '2025-09-01' },
];

const now = new Date().toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000).toISOString();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600000).toISOString();

const DEFAULT_SUPPORT_TICKETS: SupportTicket[] = [
  { id: 'TKT-001', ticketId: 'TKT-001', title: 'Login page not loading', description: 'Users report blank screen on login', status: 'Open', priority: 'High', assigneeName: 'Emily Rodriguez', assigneeId: 'USR-003', customerName: 'Tech Corp', category: 'Bug', responseTime: 45, createdAt: hoursAgo(2), updatedAt: hoursAgo(1) },
  { id: 'TKT-002', ticketId: 'TKT-002', title: 'Payment gateway timeout', description: 'Stripe integration timing out', status: 'InProgress', priority: 'Critical', assigneeName: 'Chris Martinez', assigneeId: 'USR-008', customerName: 'Retail Plus', category: 'Integration', responseTime: 15, createdAt: hoursAgo(5), updatedAt: hoursAgo(3) },
  { id: 'TKT-003', ticketId: 'TKT-003', title: 'Email notifications delayed', description: 'Emails arriving 30+ minutes late', status: 'InProgress', priority: 'Medium', assigneeName: 'Nina Patel', category: 'Infrastructure', responseTime: 120, createdAt: daysAgo(1), updatedAt: hoursAgo(6) },
  { id: 'TKT-004', ticketId: 'TKT-004', title: 'Dashboard charts not displaying', description: 'Recharts failing to render', status: 'Resolved', priority: 'High', assigneeName: 'Emily Rodriguez', assigneeId: 'USR-003', customerName: 'Finance Hub', category: 'Bug', responseTime: 30, resolvedAt: hoursAgo(12), createdAt: daysAgo(2), updatedAt: hoursAgo(12) },
  { id: 'TKT-005', ticketId: 'TKT-005', title: 'Mobile app crash on startup', description: 'iOS app crashes after splash screen', status: 'Open', priority: 'Critical', assigneeName: 'Chris Martinez', assigneeId: 'USR-008', customerName: 'Health Systems', category: 'Bug', responseTime: 10, createdAt: hoursAgo(1), updatedAt: hoursAgo(1) },
  { id: 'TKT-006', ticketId: 'TKT-006', title: 'Export CSV not working', description: 'CSV export returns empty file', status: 'Open', priority: 'Medium', assigneeName: 'Emily Rodriguez', assigneeId: 'USR-003', customerName: 'Education Pro', category: 'Feature', responseTime: 60, createdAt: hoursAgo(4), updatedAt: hoursAgo(3) },
  { id: 'TKT-007', ticketId: 'TKT-007', title: 'Password reset email missing', description: 'Reset emails never arrive', status: 'Resolved', priority: 'High', assigneeName: 'Nina Patel', customerName: 'Sales Force Inc', category: 'Authentication', responseTime: 25, resolvedAt: daysAgo(1), createdAt: daysAgo(3), updatedAt: daysAgo(1) },
  { id: 'TKT-008', ticketId: 'TKT-008', title: 'API rate limit exceeded', description: 'Third-party API hitting limits', status: 'Closed', priority: 'Low', assigneeName: 'Chris Martinez', assigneeId: 'USR-008', customerName: 'Tech Corp', category: 'Integration', responseTime: 90, resolvedAt: daysAgo(5), closedAt: daysAgo(4), createdAt: daysAgo(7), updatedAt: daysAgo(4) },
  { id: 'TKT-009', ticketId: 'TKT-009', title: 'User avatar upload fails', description: 'Images over 2MB are rejected silently', status: 'InProgress', priority: 'Low', assigneeName: 'Emily Rodriguez', assigneeId: 'USR-003', category: 'Feature', responseTime: 200, createdAt: daysAgo(4), updatedAt: daysAgo(2) },
  { id: 'TKT-010', ticketId: 'TKT-010', title: 'Report generation slow', description: 'Monthly reports take 5+ minutes', status: 'Open', priority: 'Medium', assigneeName: 'Nina Patel', customerName: 'Finance Hub', category: 'Performance', responseTime: 45, createdAt: hoursAgo(8), updatedAt: hoursAgo(6) },
];

const DEFAULT_PROJECTS: Project[] = [
  { id: 'PRJ-001', projectId: 'PRJ-001', name: 'Mobile App Redesign', clientId: 'CLT-001', clientName: 'Tech Corp', status: 'InProgress', progress: 65, budget: 150000, spent: 97500, startDate: daysAgo(60), deadline: daysFromNow(30), createdAt: daysAgo(60), updatedAt: daysAgo(1) },
  { id: 'PRJ-002', projectId: 'PRJ-002', name: 'E-commerce Platform', clientId: 'CLT-002', clientName: 'Retail Plus', status: 'InProgress', progress: 42, budget: 200000, spent: 84000, startDate: daysAgo(45), deadline: daysFromNow(60), createdAt: daysAgo(45), updatedAt: daysAgo(2) },
  { id: 'PRJ-003', projectId: 'PRJ-003', name: 'CRM Integration', clientId: 'CLT-004', clientName: 'Sales Force Inc', status: 'Review', progress: 95, budget: 75000, spent: 71250, startDate: daysAgo(90), deadline: daysFromNow(7), createdAt: daysAgo(90), updatedAt: daysAgo(1) },
  { id: 'PRJ-004', projectId: 'PRJ-004', name: 'Data Analytics Dashboard', clientId: 'CLT-003', clientName: 'Finance Hub', status: 'Planning', progress: 15, budget: 120000, spent: 18000, startDate: daysAgo(14), deadline: daysFromNow(90), createdAt: daysAgo(14), updatedAt: daysAgo(3) },
  { id: 'PRJ-005', projectId: 'PRJ-005', name: 'API Modernization', clientId: 'CLT-001', clientName: 'Tech Corp', status: 'Completed', progress: 100, budget: 180000, spent: 175000, startDate: daysAgo(120), deadline: daysAgo(10), createdAt: daysAgo(120), updatedAt: daysAgo(10) },
  { id: 'PRJ-006', projectId: 'PRJ-006', name: 'Patient Portal v2', clientId: 'CLT-005', clientName: 'Health Systems', status: 'InProgress', progress: 55, budget: 95000, spent: 52250, startDate: daysAgo(40), deadline: daysFromNow(45), createdAt: daysAgo(40), updatedAt: daysAgo(1) },
  { id: 'PRJ-007', projectId: 'PRJ-007', name: 'Learning Platform MVP', clientId: 'CLT-006', clientName: 'Education Pro', status: 'Planning', progress: 8, budget: 85000, spent: 6800, startDate: daysAgo(7), deadline: daysFromNow(120), createdAt: daysAgo(7), updatedAt: daysAgo(2) },
];

const DEFAULT_CLIENTS: Client[] = [
  { id: 'CLT-001', clientId: 'CLT-001', name: 'Tech Corp', industry: 'Technology', status: 'Active', value: 450000, satisfaction: 92, contactName: 'John Davies', contactEmail: 'john@techcorp.com', lastContactDate: daysAgo(2), createdAt: daysAgo(365), updatedAt: daysAgo(2) },
  { id: 'CLT-002', clientId: 'CLT-002', name: 'Retail Plus', industry: 'Retail', status: 'Active', value: 280000, satisfaction: 88, contactName: 'Maria Santos', contactEmail: 'maria@retailplus.com', lastContactDate: daysAgo(5), createdAt: daysAgo(300), updatedAt: daysAgo(5) },
  { id: 'CLT-003', clientId: 'CLT-003', name: 'Finance Hub', industry: 'Finance', status: 'Active', value: 350000, satisfaction: 95, contactName: 'Richard Li', contactEmail: 'richard@financehub.com', lastContactDate: daysAgo(1), createdAt: daysAgo(280), updatedAt: daysAgo(1) },
  { id: 'CLT-004', clientId: 'CLT-004', name: 'Sales Force Inc', industry: 'Software', status: 'Active', value: 220000, satisfaction: 87, contactName: 'Andrew Park', contactEmail: 'andrew@salesforceinc.com', lastContactDate: daysAgo(7), createdAt: daysAgo(200), updatedAt: daysAgo(7) },
  { id: 'CLT-005', clientId: 'CLT-005', name: 'Health Systems', industry: 'Healthcare', status: 'Active', value: 320000, satisfaction: 90, contactName: 'Dr. Susan Miller', contactEmail: 'susan@healthsystems.com', lastContactDate: daysAgo(3), createdAt: daysAgo(180), updatedAt: daysAgo(3) },
  { id: 'CLT-006', clientId: 'CLT-006', name: 'Education Pro', industry: 'Education', status: 'Prospect', value: 150000, satisfaction: 0, contactName: 'Linda Chang', contactEmail: 'linda@edupro.com', lastContactDate: daysAgo(14), createdAt: daysAgo(30), updatedAt: daysAgo(14) },
  { id: 'CLT-007', clientId: 'CLT-007', name: 'Green Energy Co', industry: 'Energy', status: 'Active', value: 190000, satisfaction: 85, contactName: 'Mike Green', contactEmail: 'mike@greenenergy.com', lastContactDate: daysAgo(10), createdAt: daysAgo(150), updatedAt: daysAgo(10) },
  { id: 'CLT-008', clientId: 'CLT-008', name: 'Urban Logistics', industry: 'Logistics', status: 'Inactive', value: 120000, satisfaction: 72, contactName: 'Sam Brown', contactEmail: 'sam@urbanlogistics.com', lastContactDate: daysAgo(45), createdAt: daysAgo(400), updatedAt: daysAgo(45) },
];

const DEFAULT_BUILDS: Build[] = Array.from({ length: 15 }, (_, i) => ({
  id: `BLD-${String(i + 1).padStart(3, '0')}`,
  buildId: `BLD-${String(i + 1).padStart(3, '0')}`,
  buildNumber: 1042 + i,
  status: (i % 5 === 3 ? 'Failed' : 'Success') as Build['status'],
  branch: ['main', 'develop', 'feature/new-ui', 'hotfix/login-fix', 'release/v2.1'][i % 5],
  commit: `${(Math.random() * 0xFFFFFF << 0).toString(16).padStart(6, '0')}`,
  authorName: ['Michael Chen', 'Alex Russo', 'Rachel Green', 'David Kim'][i % 4],
  authorEmail: ['michael', 'alex', 'rachel', 'david'][i % 4] + '@company.com',
  duration: 180 + Math.floor(Math.random() * 120),
  queueTime: 5 + Math.floor(Math.random() * 30),
  startTime: hoursAgo(i * 4 + 1),
  finishTime: hoursAgo(i * 4),
  repository: 'main-repo',
  buildDefinitionName: 'Main Build Pipeline',
  createdAt: hoursAgo(i * 4 + 1),
}));

const DEFAULT_QUALITY_SCORES: QualityScore[] = [
  { id: 'QS-001', category: 'Overall Evaluation', score: 85, target: 90, issues: 12, criticalIssues: 2, trend: 'Improving', lastUpdated: now, overallScore: 85, testCoverage: 78, codeQuality: 82, performanceScore: 88, securityScore: 92, bugDensity: 15 },
  { id: 'QS-002', category: 'Support Response Time', score: 87, target: 85, issues: 3, criticalIssues: 0, trend: 'Improving', lastUpdated: now },
  { id: 'QS-003', category: 'Project Delivery', score: 92, target: 90, issues: 2, criticalIssues: 0, trend: 'Stable', lastUpdated: now },
  { id: 'QS-004', category: 'Client Satisfaction', score: 90, target: 88, issues: 1, criticalIssues: 0, trend: 'Improving', lastUpdated: now },
  { id: 'QS-005', category: 'Build Success Rate', score: 94, target: 95, issues: 5, criticalIssues: 1, trend: 'Declining', lastUpdated: now },
  { id: 'QS-006', category: 'Code Quality', score: 85, target: 90, issues: 8, criticalIssues: 1, trend: 'Stable', lastUpdated: now },
];

const DEFAULT_QUALITY_RECOMMENDATIONS: QualityRecommendation[] = [
  { id: 'QR-001', category: 'Testing', severity: 'High', title: 'Improve test coverage for payment module', description: 'Current test coverage is 65%, target is 80%.', projectName: 'E-commerce Platform', assignedTo: 'Michael Chen', actionItems: ['Write unit tests for edge cases', 'Add integration tests', 'Implement E2E tests'], estimatedImpact: 80, priority: 1, status: 'Open', createdAt: daysAgo(2), updatedAt: daysAgo(1) },
  { id: 'QR-002', category: 'Code Quality', severity: 'Medium', title: 'Reduce cyclomatic complexity in UserService', description: 'Several methods have complexity > 15.', projectName: 'Customer Portal', assignedTo: 'Alex Russo', actionItems: ['Refactor getUserData', 'Extract validation logic'], estimatedImpact: 60, priority: 2, status: 'InProgress', createdAt: daysAgo(5), updatedAt: daysAgo(1) },
  { id: 'QR-003', category: 'Security', severity: 'Critical', title: 'Fix authentication token validation', description: 'JWT tokens not validated properly.', projectName: 'Mobile App', assignedTo: 'Rachel Green', actionItems: ['Implement proper token validation', 'Add token expiration checks'], estimatedImpact: 100, priority: 1, status: 'Open', createdAt: daysAgo(1), updatedAt: daysAgo(1) },
  { id: 'QR-004', category: 'Performance', severity: 'Medium', title: 'Optimize database queries in reports', description: 'Some queries taking > 3 seconds.', projectName: 'Analytics Dashboard', assignedTo: 'David Kim', actionItems: ['Add indexes', 'Optimize JOINs', 'Implement caching'], estimatedImpact: 70, priority: 3, status: 'Open', createdAt: daysAgo(3), updatedAt: daysAgo(3) },
  { id: 'QR-005', category: 'Documentation', severity: 'Low', title: 'Update API documentation', description: 'Recent API changes not documented.', projectName: 'API Gateway', assignedTo: 'Tom Anderson', actionItems: ['Document new endpoints', 'Update examples'], estimatedImpact: 40, priority: 4, status: 'Dismissed', createdAt: daysAgo(7), updatedAt: daysAgo(6) },
];

const DEFAULT_SALES_DEALS: SalesDeal[] = [
  { id: 'SD-001', name: 'Enterprise License - Tech Corp', clientName: 'Tech Corp', value: 120000, stage: 'Negotiation', probability: 80, assigneeId: 'USR-007', assigneeName: 'Amanda Foster', expectedCloseDate: daysFromNow(14), createdAt: daysAgo(30), updatedAt: daysAgo(2) },
  { id: 'SD-002', name: 'Platform Migration - Retail Plus', clientName: 'Retail Plus', value: 85000, stage: 'Proposal', probability: 60, assigneeId: 'TM-016', assigneeName: 'Ryan Brooks', expectedCloseDate: daysFromNow(30), createdAt: daysAgo(20), updatedAt: daysAgo(5) },
  { id: 'SD-003', name: 'Annual Contract Renewal - Finance Hub', clientName: 'Finance Hub', value: 200000, stage: 'Closed Won', probability: 100, assigneeId: 'USR-007', assigneeName: 'Amanda Foster', expectedCloseDate: daysAgo(5), createdAt: daysAgo(60), updatedAt: daysAgo(5) },
  { id: 'SD-004', name: 'New Implementation - Education Pro', clientName: 'Education Pro', value: 95000, stage: 'Qualification', probability: 35, assigneeId: 'TM-017', assigneeName: 'Dana White', expectedCloseDate: daysFromNow(60), createdAt: daysAgo(10), updatedAt: daysAgo(3) },
  { id: 'SD-005', name: 'Support Package - Health Systems', clientName: 'Health Systems', value: 45000, stage: 'Closed Won', probability: 100, assigneeId: 'TM-016', assigneeName: 'Ryan Brooks', expectedCloseDate: daysAgo(15), createdAt: daysAgo(45), updatedAt: daysAgo(15) },
  { id: 'SD-006', name: 'Consulting Project - Green Energy', clientName: 'Green Energy Co', value: 65000, stage: 'Prospecting', probability: 20, assigneeId: 'USR-007', assigneeName: 'Amanda Foster', expectedCloseDate: daysFromNow(90), createdAt: daysAgo(5), updatedAt: daysAgo(1) },
  { id: 'SD-007', name: 'Integration Package - Urban Logistics', clientName: 'Urban Logistics', value: 55000, stage: 'Closed Lost', probability: 0, assigneeId: 'TM-017', assigneeName: 'Dana White', expectedCloseDate: daysAgo(10), createdAt: daysAgo(40), updatedAt: daysAgo(10) },
  { id: 'SD-008', name: 'Premium Tier Upgrade - Sales Force Inc', clientName: 'Sales Force Inc', value: 75000, stage: 'Proposal', probability: 55, assigneeId: 'TM-016', assigneeName: 'Ryan Brooks', expectedCloseDate: daysFromNow(21), createdAt: daysAgo(15), updatedAt: daysAgo(4) },
];

const DEFAULT_SALES_METRICS: SalesMetrics = {
  totalRevenue: 1250000, revenueChange: 12.5, totalDeals: 8, wonDeals: 2, lostDeals: 1, avgDealSize: 92500, conversionRate: 28, pipelineValue: 445000, quotaAttainment: 78, newLeads: 34, meetingsScheduled: 18, proposalsSent: 6,
};

const DEFAULT_MARKETING_CAMPAIGNS: MarketingCampaign[] = [
  { id: 'MC-001', name: 'Q1 Product Launch', type: 'Email', status: 'Active', budget: 15000, spent: 8500, impressions: 45000, clicks: 3200, conversions: 280, roi: 185, startDate: daysAgo(30), endDate: daysFromNow(60), createdAt: daysAgo(45), updatedAt: daysAgo(1) },
  { id: 'MC-002', name: 'LinkedIn B2B Campaign', type: 'Social', status: 'Active', budget: 8000, spent: 5200, impressions: 120000, clicks: 4800, conversions: 150, roi: 140, startDate: daysAgo(21), endDate: daysFromNow(40), createdAt: daysAgo(30), updatedAt: daysAgo(2) },
  { id: 'MC-003', name: 'Google Ads - Enterprise', type: 'PPC', status: 'Active', budget: 25000, spent: 18500, impressions: 250000, clicks: 12500, conversions: 420, roi: 220, startDate: daysAgo(60), endDate: daysFromNow(30), createdAt: daysAgo(65), updatedAt: daysAgo(1) },
  { id: 'MC-004', name: 'Technical Blog Series', type: 'Content', status: 'Active', budget: 5000, spent: 3800, impressions: 35000, clicks: 8200, conversions: 95, roi: 310, startDate: daysAgo(45), endDate: daysFromNow(45), createdAt: daysAgo(50), updatedAt: daysAgo(3) },
  { id: 'MC-005', name: 'Industry Conference 2026', type: 'Event', status: 'Draft', budget: 30000, spent: 5000, impressions: 0, clicks: 0, conversions: 0, roi: 0, startDate: daysFromNow(60), endDate: daysFromNow(63), createdAt: daysAgo(14), updatedAt: daysAgo(7) },
  { id: 'MC-006', name: 'SEO Optimization Sprint', type: 'SEO', status: 'Completed', budget: 12000, spent: 11800, impressions: 180000, clicks: 15000, conversions: 520, roi: 340, startDate: daysAgo(90), endDate: daysAgo(30), createdAt: daysAgo(95), updatedAt: daysAgo(30) },
];

const DEFAULT_MARKETING_METRICS: MarketingMetrics = {
  totalLeads: 342, leadsChange: 18.5, websiteTraffic: 125000, trafficChange: 22.3, conversionRate: 3.8, conversionChange: 0.5, socialEngagement: 8500, socialChange: 15.2, emailOpenRate: 24.5, emailClickRate: 4.2, contentPublished: 28, activeCampaigns: 4, totalBudget: 95000, totalSpent: 52800,
};

const DEFAULT_BUSINESSDEV_OPPORTUNITIES: BusinessDevOpportunity[] = [
  { id: 'BD-001', name: 'Cloud Infrastructure Partnership', partnerName: 'AWS', type: 'Partnership', status: 'InDiscussion', potentialValue: 500000, probability: 60, leadName: 'James Wilson', description: 'Strategic cloud partnership for enterprise clients', createdAt: daysAgo(30), updatedAt: daysAgo(3) },
  { id: 'BD-002', name: 'CRM Reseller Agreement', partnerName: 'Salesforce', type: 'Reseller', status: 'Negotiation', potentialValue: 300000, probability: 75, leadName: 'Patricia Hayes', description: 'Reseller agreement for SMB segment', createdAt: daysAgo(45), updatedAt: daysAgo(1) },
  { id: 'BD-003', name: 'AI/ML Integration', partnerName: 'OpenAI', type: 'Integration', status: 'Evaluating', potentialValue: 200000, probability: 40, leadName: 'James Wilson', description: 'Integrate AI capabilities into platform', createdAt: daysAgo(14), updatedAt: daysAgo(5) },
  { id: 'BD-004', name: 'Healthcare Market Entry', partnerName: 'MedTech Solutions', type: 'JointVenture', status: 'Identified', potentialValue: 750000, probability: 25, leadName: 'Patricia Hayes', description: 'Joint venture to enter healthcare vertical', createdAt: daysAgo(7), updatedAt: daysAgo(2) },
  { id: 'BD-005', name: 'Analytics Partner Program', partnerName: 'Tableau', type: 'Partnership', status: 'Closed', potentialValue: 180000, probability: 100, leadName: 'James Wilson', description: 'Analytics and reporting partnership', createdAt: daysAgo(90), updatedAt: daysAgo(30) },
];

const DEFAULT_BUSINESSDEV_METRICS: BusinessDevMetrics = {
  totalOpportunities: 5, activeOpportunities: 4, closedOpportunities: 1, pipelineValue: 1930000, partnerships: 8, newPartnerships: 2, avgDealTime: 45, successRate: 62, revenueFromPartners: 420000, revenueChange: 15.3,
};

const DEFAULT_MEETINGS: Meeting[] = [
  { id: 1, meetingId: 'MTG-2026-001', title: 'Q1 Strategic Planning Session', description: 'Quarterly planning for product roadmap and team objectives', meetingDate: '2026-02-10T10:00:00', duration: 120, type: 'Quarterly', status: 'Completed', location: 'Conference Room A', isVirtual: false, meetingLink: null, agenda: '1. Review Q4 2025 achievements\n2. Present Q1 2026 OKRs\n3. Resource allocation\n4. Budget review\n5. Action items', attendeeNames: 'Sarah Johnson, Michael Chen, Emily Rodriguez, David Kim, Amanda Foster', teamId: 'product', teamName: 'Product', createdBy: 'USR-001', createdByName: 'Sarah Johnson', createdAt: '2026-02-01T09:00:00', updatedAt: '2026-02-10T12:30:00', totalNotes: 5, totalTasks: 8, totalActionPoints: 12 },
  { id: 2, meetingId: 'MTG-2026-002', title: 'Weekly Development Sync', description: 'Team standup and sprint planning', meetingDate: '2026-02-12T09:00:00', duration: 45, type: 'Weekly', status: 'Completed', location: null, isVirtual: true, meetingLink: 'https://teams.microsoft.com/l/meetup-join/dev-sync', agenda: '1. Sprint progress\n2. Blockers\n3. Code review highlights', attendeeNames: 'Michael Chen, Emily Rodriguez, Robert Taylor, Chris Martinez', teamId: 'product', teamName: 'Product', createdBy: 'USR-002', createdByName: 'Michael Chen', createdAt: '2026-02-05T10:00:00', updatedAt: '2026-02-12T10:00:00', totalNotes: 3, totalTasks: 5, totalActionPoints: 7 },
  { id: 3, meetingId: 'MTG-2026-003', title: 'Client Onboarding: Acme Corp', description: 'Initial kickoff meeting with new enterprise client', meetingDate: '2026-02-15T14:00:00', duration: 90, type: 'AdHoc', status: 'Completed', location: 'Conference Room B', isVirtual: false, meetingLink: null, agenda: '1. Introduction\n2. Scope discussion\n3. Timeline review\n4. Resource allocation', attendeeNames: 'Karen Thompson, Tom Anderson, Robert Taylor', teamId: 'implementation', teamName: 'Implementation', createdBy: 'USR-011', createdByName: 'Karen Thompson', createdAt: '2026-02-10T09:00:00', updatedAt: '2026-02-15T16:00:00', totalNotes: 4, totalTasks: 6, totalActionPoints: 9 },
  { id: 4, meetingId: 'MTG-2026-004', title: 'Sales Pipeline Review', description: 'Monthly review of sales pipeline and forecasts', meetingDate: '2026-03-08T11:00:00', duration: 60, type: 'Monthly', status: 'Scheduled', location: null, isVirtual: true, meetingLink: 'https://teams.microsoft.com/l/meetup-join/sales-review', agenda: '1. Pipeline status\n2. Forecast updates\n3. Deal reviews\n4. Action items', attendeeNames: 'Amanda Foster, Ryan Brooks, Dana White, Sarah Johnson', teamId: 'sales', teamName: 'Sales', createdBy: 'USR-007', createdByName: 'Amanda Foster', createdAt: '2026-03-01T09:00:00', updatedAt: '2026-03-01T09:00:00', totalNotes: 0, totalTasks: 0, totalActionPoints: 0 },
  { id: 5, meetingId: 'MTG-2026-005', title: 'Marketing Campaign Review', description: 'Review Q1 marketing campaign performance', meetingDate: '2026-03-10T15:00:00', duration: 60, type: 'Monthly', status: 'Scheduled', location: 'Conference Room A', isVirtual: false, meetingLink: null, agenda: '1. Campaign metrics\n2. ROI analysis\n3. Q2 planning', attendeeNames: 'Lisa Park, Kevin Nguyen, Megan Fox, Sarah Johnson', teamId: 'marketing', teamName: 'Marketing', createdBy: 'USR-009', createdByName: 'Lisa Park', createdAt: '2026-03-02T10:00:00', updatedAt: '2026-03-02T10:00:00', totalNotes: 0, totalTasks: 0, totalActionPoints: 0 },
];

const DEFAULT_NOTES: Note[] = [
  { id: 1, noteId: 'NOTE-001', meetingId: 'MTG-2026-001', title: 'Q1 OKR Summary', content: 'Key objectives for Q1 2026 were defined...', type: 'MeetingNote', tags: 'planning,okr,quarterly', createdBy: 'USR-001', createdByName: 'Sarah Johnson', createdAt: '2026-02-10T12:00:00', updatedAt: '2026-02-10T12:30:00', isAiEnhanced: true, aiSummary: 'Q1 objectives focus on platform modernization, customer satisfaction improvement, and new market expansion.' },
  { id: 2, noteId: 'NOTE-002', meetingId: 'MTG-2026-002', title: 'Sprint 14 Progress', content: 'Sprint 14 velocity was 42 points...', type: 'MeetingNote', tags: 'sprint,development,progress', createdBy: 'USR-002', createdByName: 'Michael Chen', createdAt: '2026-02-12T10:00:00', updatedAt: '2026-02-12T10:30:00', isAiEnhanced: false, aiSummary: null },
  { id: 3, noteId: 'NOTE-003', meetingId: null, title: 'Architecture Decision Record: API Gateway', content: 'After evaluation of multiple options, we selected Kong as our API gateway...', type: 'General', tags: 'architecture,api,decision', createdBy: 'USR-002', createdByName: 'Michael Chen', createdAt: '2026-02-14T11:00:00', updatedAt: '2026-02-14T14:00:00', isAiEnhanced: false, aiSummary: null },
  { id: 4, noteId: 'NOTE-004', meetingId: 'MTG-2026-003', title: 'Acme Corp Onboarding Requirements', content: 'Client requires SSO integration, custom branding, data migration from legacy system...', type: 'MeetingNote', tags: 'client,onboarding,requirements', createdBy: 'USR-011', createdByName: 'Karen Thompson', createdAt: '2026-02-15T16:00:00', updatedAt: '2026-02-15T17:00:00', isAiEnhanced: true, aiSummary: 'Acme Corp needs SSO, custom branding, and data migration. Timeline: 12 weeks.' },
];

const DEFAULT_TASKS: Task[] = [
  { id: 1, taskId: 'TASK-001', title: 'Implement SSO for Acme Corp', description: 'Set up SAML-based SSO integration', status: 'InProgress', priority: 'High', assigneeId: 'USR-006', assigneeName: 'Robert Taylor', meetingId: 'MTG-2026-003', dueDate: daysFromNow(14), completedDate: null, teamId: 'implementation', teamName: 'Implementation', createdBy: 'USR-011', createdByName: 'Karen Thompson', createdAt: '2026-02-15T16:30:00', updatedAt: daysAgo(1) },
  { id: 2, taskId: 'TASK-002', title: 'Update API documentation', description: 'Document new v2 endpoints', status: 'Todo', priority: 'Medium', assigneeId: 'USR-004', assigneeName: 'David Kim', meetingId: 'MTG-2026-002', dueDate: daysFromNow(7), completedDate: null, teamId: 'product', teamName: 'Product', createdBy: 'USR-002', createdByName: 'Michael Chen', createdAt: '2026-02-12T10:30:00', updatedAt: daysAgo(2) },
  { id: 3, taskId: 'TASK-003', title: 'Fix payment gateway timeout', description: 'Investigate and fix Stripe timeout issue', status: 'InProgress', priority: 'Critical', assigneeId: 'TM-011', assigneeName: 'Alex Russo', meetingId: null, dueDate: daysFromNow(2), completedDate: null, teamId: 'product', teamName: 'Product', createdBy: 'USR-002', createdByName: 'Michael Chen', createdAt: daysAgo(3), updatedAt: daysAgo(1) },
  { id: 4, taskId: 'TASK-004', title: 'Prepare Q1 revenue report', description: 'Compile sales figures for board review', status: 'Todo', priority: 'High', assigneeId: 'USR-007', assigneeName: 'Amanda Foster', meetingId: null, dueDate: daysFromNow(5), completedDate: null, teamId: 'sales', teamName: 'Sales', createdBy: 'USR-001', createdByName: 'Sarah Johnson', createdAt: daysAgo(5), updatedAt: daysAgo(3) },
  { id: 5, taskId: 'TASK-005', title: 'Write test cases for checkout flow', description: 'Full E2E test coverage for checkout', status: 'Done', priority: 'High', assigneeId: 'TM-014', assigneeName: 'Mark Stevens', meetingId: 'MTG-2026-001', dueDate: daysAgo(3), completedDate: daysAgo(4), teamId: 'quality', teamName: 'Quality Control', createdBy: 'USR-005', createdByName: 'Jessica Williams', createdAt: daysAgo(14), updatedAt: daysAgo(4) },
  { id: 6, taskId: 'TASK-006', title: 'Launch LinkedIn campaign', description: 'Execute B2B LinkedIn ad campaign', status: 'InProgress', priority: 'Medium', assigneeId: 'TM-020', assigneeName: 'Megan Fox', meetingId: null, dueDate: daysFromNow(10), completedDate: null, teamId: 'marketing', teamName: 'Marketing', createdBy: 'USR-009', createdByName: 'Lisa Park', createdAt: daysAgo(7), updatedAt: daysAgo(2) },
  { id: 7, taskId: 'TASK-007', title: 'Partner onboarding docs', description: 'Create partner onboarding documentation', status: 'Todo', priority: 'Medium', assigneeId: 'TM-022', assigneeName: 'Patricia Hayes', meetingId: null, dueDate: daysFromNow(21), completedDate: null, teamId: 'business-dev', teamName: 'Business Development', createdBy: 'USR-010', createdByName: 'James Wilson', createdAt: daysAgo(3), updatedAt: daysAgo(1) },
  { id: 8, taskId: 'TASK-008', title: 'Migrate client data', description: 'Migrate Acme Corp data from legacy CRM', status: 'Todo', priority: 'High', assigneeId: 'TM-005', assigneeName: 'Robert Taylor', meetingId: 'MTG-2026-003', dueDate: daysFromNow(21), completedDate: null, teamId: 'implementation', teamName: 'Implementation', createdBy: 'USR-012', createdByName: 'Tom Anderson', createdAt: '2026-02-15T17:00:00', updatedAt: daysAgo(2) },
];

const DEFAULT_ACTION_POINTS: ActionPoint[] = [
  { id: 1, actionPointId: 'AP-001', meetingId: 'MTG-2026-001', description: 'Finalize Q1 budget allocation', priority: 'High', status: 'Completed', assigneeId: 'USR-001', assigneeName: 'Sarah Johnson', dueDate: daysAgo(7), completedDate: daysAgo(8), createdAt: '2026-02-10T12:00:00', updatedAt: daysAgo(8) },
  { id: 2, actionPointId: 'AP-002', meetingId: 'MTG-2026-001', description: 'Schedule team capacity planning', priority: 'Medium', status: 'InProgress', assigneeId: 'USR-002', assigneeName: 'Michael Chen', dueDate: daysFromNow(7), completedDate: null, createdAt: '2026-02-10T12:00:00', updatedAt: daysAgo(2) },
  { id: 3, actionPointId: 'AP-003', meetingId: 'MTG-2026-002', description: 'Review pull requests backlog', priority: 'High', status: 'Open', assigneeId: 'USR-004', assigneeName: 'David Kim', dueDate: daysFromNow(3), completedDate: null, createdAt: '2026-02-12T10:00:00', updatedAt: daysAgo(1) },
  { id: 4, actionPointId: 'AP-004', meetingId: 'MTG-2026-003', description: 'Send Acme Corp SOW document', priority: 'Critical', status: 'Completed', assigneeId: 'USR-011', assigneeName: 'Karen Thompson', dueDate: daysAgo(5), completedDate: daysAgo(6), createdAt: '2026-02-15T16:00:00', updatedAt: daysAgo(6) },
  { id: 5, actionPointId: 'AP-005', meetingId: 'MTG-2026-003', description: 'Set up development environment for Acme', priority: 'High', status: 'InProgress', assigneeId: 'USR-006', assigneeName: 'Robert Taylor', dueDate: daysFromNow(5), completedDate: null, createdAt: '2026-02-15T16:00:00', updatedAt: daysAgo(1) },
];

const DEFAULT_INTEGRATIONS: Integration[] = [
  { id: 'INT-001', name: 'Zoho Support', type: 'zoho', status: 'connected', lastSync: hoursAgo(0.25), config: { region: 'US', ticketSync: true } },
  { id: 'INT-002', name: 'Avaza Projects', type: 'avaza', status: 'connected', lastSync: hoursAgo(0.5), config: { projectTracking: true, timeTracking: true } },
  { id: 'INT-003', name: 'OnePage CRM', type: 'onepage', status: 'connected', lastSync: hoursAgo(0.75), config: { dealSync: true, contactSync: true } },
  { id: 'INT-004', name: 'Azure DevOps', type: 'devops', status: 'connected', lastSync: hoursAgo(0.17), config: { buildPipeline: true, releases: true } },
  { id: 'INT-005', name: 'Azure OpenAI / Copilot', type: 'azure', status: 'connected', lastSync: hoursAgo(0.08), config: { copilotEnabled: true, aiNoteSummaries: true, actionItemExtraction: true } },
];

const DEFAULT_BILLING_INVOICES: BillingInvoice[] = [
  { id: 'INV-001', invoiceNumber: 'INV-2026-001', clientId: 'CLT-001', clientName: 'Tech Corp', amount: 45000, status: 'Paid', issueDate: daysAgo(30), dueDate: daysAgo(0), paidDate: daysAgo(5), items: [{ description: 'Mobile App Redesign - Phase 1', quantity: 1, rate: 45000, amount: 45000 }], createdAt: daysAgo(30) },
  { id: 'INV-002', invoiceNumber: 'INV-2026-002', clientId: 'CLT-002', clientName: 'Retail Plus', amount: 28000, status: 'Sent', issueDate: daysAgo(15), dueDate: daysFromNow(15), items: [{ description: 'E-commerce Platform - Sprint 3', quantity: 1, rate: 28000, amount: 28000 }], createdAt: daysAgo(15) },
  { id: 'INV-003', invoiceNumber: 'INV-2026-003', clientId: 'CLT-003', clientName: 'Finance Hub', amount: 35000, status: 'Paid', issueDate: daysAgo(45), dueDate: daysAgo(15), paidDate: daysAgo(18), items: [{ description: 'Analytics Dashboard - Phase 2', quantity: 1, rate: 35000, amount: 35000 }], createdAt: daysAgo(45) },
  { id: 'INV-004', invoiceNumber: 'INV-2026-004', clientId: 'CLT-005', clientName: 'Health Systems', amount: 22000, status: 'Overdue', issueDate: daysAgo(60), dueDate: daysAgo(30), items: [{ description: 'Patient Portal - Phase 1', quantity: 1, rate: 22000, amount: 22000 }], createdAt: daysAgo(60) },
  { id: 'INV-005', invoiceNumber: 'INV-2026-005', clientId: 'CLT-004', clientName: 'Sales Force Inc', amount: 18000, status: 'Draft', issueDate: now, dueDate: daysFromNow(30), items: [{ description: 'CRM Integration - Final Phase', quantity: 1, rate: 18000, amount: 18000 }], createdAt: now },
  { id: 'INV-006', invoiceNumber: 'INV-2026-006', clientId: 'CLT-001', clientName: 'Tech Corp', amount: 52000, status: 'Sent', issueDate: daysAgo(7), dueDate: daysFromNow(23), items: [{ description: 'Mobile App Redesign - Phase 2', quantity: 1, rate: 52000, amount: 52000 }], createdAt: daysAgo(7) },
];

const DEFAULT_BILLING_METRICS: BillingMetrics = {
  totalRevenue: 680000, revenueChange: 8.5, outstandingAmount: 102000, overdueAmount: 22000, paidInvoices: 12, pendingInvoices: 4, overdueInvoices: 1, avgPaymentDays: 22, monthlyRecurring: 85000,
};

const DEFAULT_EMPLOYEE_UTILIZATION: EmployeeUtilization[] = [
  { id: 'EU-001', name: 'Sarah Chen', teamId: 'client-management', teamName: 'Client Services', teamColor: '#3B82F6', billableHours: 152, unbillableHours: 8, totalHours: 160, utilizationRate: 95, revenueGenerated: 22800, trend: 'up' },
  { id: 'EU-002', name: 'Michael Torres', teamId: 'implementation', teamName: 'Implementation', teamColor: '#8B5CF6', billableHours: 145, unbillableHours: 15, totalHours: 160, utilizationRate: 91, revenueGenerated: 21750, trend: 'up' },
  { id: 'EU-003', name: 'Emily Rodriguez', teamId: 'support', teamName: 'Support', teamColor: '#10B981', billableHours: 138, unbillableHours: 22, totalHours: 160, utilizationRate: 86, revenueGenerated: 20700, trend: 'stable' },
  { id: 'EU-004', name: 'James Wilson', teamId: 'quality', teamName: 'Quality', teamColor: '#EF4444', billableHours: 128, unbillableHours: 32, totalHours: 160, utilizationRate: 80, revenueGenerated: 19200, trend: 'down' },
  { id: 'EU-005', name: 'Lisa Anderson', teamId: 'product', teamName: 'Product', teamColor: '#F59E0B', billableHours: 115, unbillableHours: 45, totalHours: 160, utilizationRate: 72, revenueGenerated: 17250, trend: 'down' },
  { id: 'EU-006', name: 'David Kim', teamId: 'business-dev', teamName: 'Business Dev', teamColor: '#14B8A6', billableHours: 105, unbillableHours: 55, totalHours: 160, utilizationRate: 66, revenueGenerated: 15750, trend: 'down' },
  { id: 'EU-007', name: 'Amanda Foster', teamId: 'sales', teamName: 'Sales', teamColor: '#EC4899', billableHours: 140, unbillableHours: 20, totalHours: 160, utilizationRate: 88, revenueGenerated: 21000, trend: 'up' },
  { id: 'EU-008', name: 'Tom Anderson', teamId: 'implementation', teamName: 'Implementation', teamColor: '#8B5CF6', billableHours: 135, unbillableHours: 25, totalHours: 160, utilizationRate: 84, revenueGenerated: 20250, trend: 'stable' },
];

const DEFAULT_UNBILLABLE_CATEGORIES: UnbillableCategory[] = [
  { id: 'UC-001', category: 'Internal Meetings', hours: 245, percentage: 28, color: '#EF4444', severity: 'critical', recommendation: 'Implement "No Meeting Wednesday" and require agenda for all meetings over 15 minutes. Target 30% reduction.' },
  { id: 'UC-002', category: 'Administrative Tasks', hours: 198, percentage: 23, color: '#F59E0B', severity: 'high', recommendation: 'High automation potential. Invest in tools: Harvest for time tracking, Expensify for expenses, Zapier for integrations.' },
  { id: 'UC-003', category: 'Training & Development', hours: 156, percentage: 18, color: '#3B82F6', severity: 'medium', recommendation: 'Convert to revenue opportunity. Offer client training sessions as value-add service or separate billable offering.' },
  { id: 'UC-004', category: 'Proposal Writing', hours: 132, percentage: 15, color: '#8B5CF6', severity: 'medium', recommendation: 'Create reusable proposal templates and component libraries. Target 50% time reduction through standardization.' },
  { id: 'UC-005', category: 'Internal Projects', hours: 89, percentage: 10, color: '#10B981', severity: 'low', recommendation: 'Review internal projects for client value alignment. Consider converting select internal work into case studies or demos.' },
  { id: 'UC-006', category: 'Sick/PTO', hours: 52, percentage: 6, color: '#64748B', severity: 'low', recommendation: 'Within expected range. Monitor for seasonal trends and ensure adequate cross-training to minimize impact.' },
];

const DEFAULT_CLIENT_BILLABILITY: ClientBillability[] = [
  { id: 'CB-001', name: 'Acme Corporation', billableHours: 520, unbillableHours: 25, billabilityRate: 95, revenue: 78000, status: 'excellent' },
  { id: 'CB-002', name: 'TechStart Industries', billableHours: 445, unbillableHours: 55, billabilityRate: 89, revenue: 66750, status: 'good' },
  { id: 'CB-003', name: 'GlobalCorp Ltd', billableHours: 380, unbillableHours: 75, billabilityRate: 84, revenue: 57000, status: 'good' },
  { id: 'CB-004', name: 'Innovate Solutions', billableHours: 298, unbillableHours: 102, billabilityRate: 75, revenue: 44700, status: 'warning' },
  { id: 'CB-005', name: 'RetailMax Systems', billableHours: 215, unbillableHours: 135, billabilityRate: 61, revenue: 32250, status: 'critical' },
];

const DEFAULT_BILLING_INSIGHTS: BillingInsight[] = [
  { id: 'BI-001', type: 'risk', title: 'Critical: 6 Employees Below 80% Utilization', description: '6 team members are below the industry standard 80% billability threshold, representing $45K in potential monthly revenue loss.', impact: '$540K annual revenue at risk', action: 'Review workload distribution and client staffing immediately', priority: 'high' },
  { id: 'BI-002', type: 'opportunity', title: 'Internal Meetings Consuming 28% of Unbillable Time', description: 'Analysis shows 245 hours/month spent in internal meetings. Reducing by 30% could convert to 73.5 billable hours monthly.', impact: '+$132K annual revenue potential', action: 'Audit meeting necessity, implement "No Meeting Wednesdays"', priority: 'high' },
  { id: 'BI-003', type: 'opportunity', title: 'RetailMax Client Has 61% Billability Rate', description: 'RetailMax Systems shows 135 unbillable hours vs 215 billable. Scope creep or inefficient project structure suspected.', impact: 'Could recover 50 hours/month = $90K annually', action: 'Renegotiate contract scope, implement change order process', priority: 'high' },
  { id: 'BI-004', type: 'recommendation', title: 'Optimize Administrative Task Automation', description: '198 hours/month on admin tasks. Implement automation tools (timesheet software, expense automation) to reduce by 40%.', impact: '+$142K annual revenue from recovered time', action: 'Invest in automation tools: Harvest, Expensify, Zapier', priority: 'medium' },
  { id: 'BI-005', type: 'recommendation', title: 'Formalize Proposal Template Process', description: '132 hours/month on proposals. Creating reusable templates and libraries could reduce time by 50%.', impact: '+$118K annual revenue from efficiency', action: 'Create proposal template library, train team on usage', priority: 'medium' },
  { id: 'BI-006', type: 'success', title: 'Client Services Team Achieving 95% Billability', description: 'Sarah Chen and Client Services team consistently hitting 95%+ utilization. Document and replicate their practices.', impact: 'Model for other teams to follow', action: 'Conduct best practices workshop led by Client Services', priority: 'low' },
  { id: 'BI-007', type: 'recommendation', title: 'Implement Billable Training Model', description: '156 hours/month on training is valuable but unbillable. Partner with clients to offer "lunch & learn" sessions as value-add.', impact: 'Convert 30% of training to billable client sessions', action: 'Create client education program, pitch to top 3 clients', priority: 'medium' },
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  { id: 'NOT-001', type: 'warning', title: 'Critical Ticket', message: 'TKT-005: Mobile app crash requires immediate attention', isRead: false, timestamp: hoursAgo(1), link: 'support' },
  { id: 'NOT-002', type: 'success', title: 'Build Succeeded', message: 'Build #1056 completed successfully on main branch', isRead: false, timestamp: hoursAgo(2), link: 'product' },
  { id: 'NOT-003', type: 'info', title: 'Meeting Reminder', message: 'Sales Pipeline Review starts in 2 hours', isRead: false, timestamp: hoursAgo(3), link: 'meetings' },
  { id: 'NOT-004', type: 'error', title: 'Invoice Overdue', message: 'INV-2026-004 from Health Systems is 30 days overdue', isRead: false, timestamp: daysAgo(1), link: 'billing' },
  { id: 'NOT-005', type: 'info', title: 'New Deal', message: 'Amanda created deal: Consulting Project - Green Energy', isRead: true, timestamp: daysAgo(5), link: 'sales' },
];

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light', sidebarCollapsed: false, defaultDashboard: 'pulse', notificationsEnabled: true, emailNotifications: true, compactMode: false, currency: 'USD',
};

const DEFAULT_ACTIVITY_LOG: ActivityLogEntry[] = [
  { id: 'ACT-001', type: 'login', domain: 'auth', title: 'User Login', description: 'Sarah Johnson logged in', userId: 'USR-001', userName: 'Sarah Johnson', timestamp: hoursAgo(0.5) },
  { id: 'ACT-002', type: 'create', domain: 'support', title: 'Ticket Created', description: 'New critical ticket: Mobile app crash on startup', userId: 'USR-003', userName: 'Emily Rodriguez', timestamp: hoursAgo(1) },
  { id: 'ACT-003', type: 'update', domain: 'projects', title: 'Project Updated', description: 'Mobile App Redesign progress updated to 65%', userId: 'USR-006', userName: 'Robert Taylor', timestamp: hoursAgo(3) },
  { id: 'ACT-004', type: 'sync', domain: 'integrations', title: 'Integration Synced', description: 'Zoho Support integration synced successfully', userId: 'USR-001', userName: 'Sarah Johnson', timestamp: hoursAgo(4) },
  { id: 'ACT-005', type: 'create', domain: 'sales', title: 'Deal Created', description: 'New deal: Consulting Project - Green Energy', userId: 'USR-007', userName: 'Amanda Foster', timestamp: daysAgo(5) },
];

// ─── State (hydrate from localStorage or use defaults) ─

let currentUser: User | null = hydrateSlice('auth', null);
let users: User[] = hydrateSlice('users', DEFAULT_USERS);
let teams: TeamConfig[] = hydrateSlice('teams', DEFAULT_TEAMS);
let teamMembers: TeamMember[] = hydrateSlice('teamMembers', DEFAULT_TEAM_MEMBERS);
let supportTickets: SupportTicket[] = hydrateSlice('support', DEFAULT_SUPPORT_TICKETS);
let projects: Project[] = hydrateSlice('projects', DEFAULT_PROJECTS);
let clients: Client[] = hydrateSlice('clients', DEFAULT_CLIENTS);
let builds: Build[] = hydrateSlice('builds', DEFAULT_BUILDS);
let qualityScores: QualityScore[] = hydrateSlice('quality', DEFAULT_QUALITY_SCORES);
let qualityRecommendations: QualityRecommendation[] = hydrateSlice('qualityRecommendations', DEFAULT_QUALITY_RECOMMENDATIONS);
let salesDeals: SalesDeal[] = hydrateSlice('sales', DEFAULT_SALES_DEALS);
let salesMetricsData: SalesMetrics = hydrateSlice('salesMetrics', DEFAULT_SALES_METRICS);
let marketingCampaigns: MarketingCampaign[] = hydrateSlice('marketing', DEFAULT_MARKETING_CAMPAIGNS);
let marketingMetricsData: MarketingMetrics = hydrateSlice('marketingMetrics', DEFAULT_MARKETING_METRICS);
let businessDevOpportunities: BusinessDevOpportunity[] = hydrateSlice('businessDev', DEFAULT_BUSINESSDEV_OPPORTUNITIES);
let businessDevMetricsData: BusinessDevMetrics = hydrateSlice('businessDevMetrics', DEFAULT_BUSINESSDEV_METRICS);
let meetings: Meeting[] = hydrateSlice('meetings', DEFAULT_MEETINGS);
let notes: Note[] = hydrateSlice('notes', DEFAULT_NOTES);
let tasks: Task[] = hydrateSlice('tasks', DEFAULT_TASKS);
let actionPoints: ActionPoint[] = hydrateSlice('actionPoints', DEFAULT_ACTION_POINTS);
let integrations: Integration[] = hydrateSlice('integrations', DEFAULT_INTEGRATIONS);
let billingInvoices: BillingInvoice[] = hydrateSlice('billing', DEFAULT_BILLING_INVOICES);
let billingMetricsData: BillingMetrics = hydrateSlice('billingMetrics', DEFAULT_BILLING_METRICS);
const _hydratedUtilization = hydrateSlice<{
  employeeUtilization: EmployeeUtilization[];
  clientBillability: ClientBillability[];
  unbillableCategories: UnbillableCategory[];
  billingInsights: BillingInsight[];
}>('utilization', {
  employeeUtilization: DEFAULT_EMPLOYEE_UTILIZATION,
  clientBillability: DEFAULT_CLIENT_BILLABILITY,
  unbillableCategories: DEFAULT_UNBILLABLE_CATEGORIES,
  billingInsights: DEFAULT_BILLING_INSIGHTS,
});
let employeeUtilization: EmployeeUtilization[] = _hydratedUtilization.employeeUtilization;
let clientBillability: ClientBillability[] = _hydratedUtilization.clientBillability;
let unbillableCategories: UnbillableCategory[] = _hydratedUtilization.unbillableCategories;
let billingInsights: BillingInsight[] = _hydratedUtilization.billingInsights;
let notifications: AppNotification[] = hydrateSlice('notifications', DEFAULT_NOTIFICATIONS);
let preferences: UserPreferences = hydrateSlice('preferences', DEFAULT_PREFERENCES);
let activityLog: ActivityLogEntry[] = hydrateSlice('activity', DEFAULT_ACTIVITY_LOG);

// ─── Auth Methods ──────────────────────────────────────

function login(email: string, _password: string): User | null {
  const user = users.find(u => u.email === email);
  if (user) {
    currentUser = user;
    notify('auth');
    addActivity({ type: 'login', domain: 'auth', title: 'User Login', description: `${user.name} logged in`, userId: user.id, userName: user.name });
    return user;
  }
  return null;
}

function loginByRole(role: UserRole): User {
  const user = users.find(u => u.role === role) || users[0];
  currentUser = user;
  notify('auth');
  return user;
}

function logout() {
  if (currentUser) {
    addActivity({ type: 'logout', domain: 'auth', title: 'User Logout', description: `${currentUser.name} logged out`, userId: currentUser.id, userName: currentUser.name });
  }
  currentUser = null;
  notify('auth');
}

// ─── User CRUD ─────────────────────────────────────────

function createUser(data: Omit<User, 'id' | 'createdAt'>): User {
  const user: User = { ...data, id: 'USR-' + generateId(), createdAt: now };
  users = [...users, user];
  notify('users');
  return user;
}

function updateUser(id: string, updates: Partial<User>): User | null {
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...updates };
  users = [...users];
  notify('users');
  if (currentUser?.id === id) { currentUser = users[idx]; notify('auth'); }
  return users[idx];
}

function deleteUser(id: string): boolean {
  const before = users.length;
  users = users.filter(u => u.id !== id);
  if (users.length < before) { notify('users'); return true; }
  return false;
}

// ─── Support CRUD ──────────────────────────────────────

function createSupportTicket(data: Omit<SupportTicket, 'id' | 'ticketId' | 'createdAt' | 'updatedAt'>): SupportTicket {
  const id = 'TKT-' + generateId();
  const ticket: SupportTicket = { ...data, id, ticketId: id, createdAt: now, updatedAt: now };
  supportTickets = [...supportTickets, ticket];
  notify('support');
  return ticket;
}

function updateSupportTicket(id: string, updates: Partial<SupportTicket>): SupportTicket | null {
  const idx = supportTickets.findIndex(t => t.id === id);
  if (idx === -1) return null;
  supportTickets[idx] = { ...supportTickets[idx], ...updates, updatedAt: now };
  supportTickets = [...supportTickets];
  notify('support');
  return supportTickets[idx];
}

function deleteSupportTicket(id: string): boolean {
  const before = supportTickets.length;
  supportTickets = supportTickets.filter(t => t.id !== id);
  if (supportTickets.length < before) { notify('support'); return true; }
  return false;
}

// ─── Project CRUD ──────────────────────────────────────

function createProject(data: Omit<Project, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>): Project {
  const id = 'PRJ-' + generateId();
  const project: Project = { ...data, id, projectId: id, createdAt: now, updatedAt: now };
  projects = [...projects, project];
  notify('projects');
  return project;
}

function updateProject(id: string, updates: Partial<Project>): Project | null {
  const idx = projects.findIndex(p => p.id === id);
  if (idx === -1) return null;
  projects[idx] = { ...projects[idx], ...updates, updatedAt: now };
  projects = [...projects];
  notify('projects');
  return projects[idx];
}

function deleteProject(id: string): boolean {
  const before = projects.length;
  projects = projects.filter(p => p.id !== id);
  if (projects.length < before) { notify('projects'); return true; }
  return false;
}

// ─── Client CRUD ───────────────────────────────────────

function createClient(data: Omit<Client, 'id' | 'clientId' | 'createdAt' | 'updatedAt'>): Client {
  const id = 'CLT-' + generateId();
  const client: Client = { ...data, id, clientId: id, createdAt: now, updatedAt: now };
  clients = [...clients, client];
  notify('clients');
  return client;
}

function updateClient(id: string, updates: Partial<Client>): Client | null {
  const idx = clients.findIndex(c => c.id === id);
  if (idx === -1) return null;
  clients[idx] = { ...clients[idx], ...updates, updatedAt: now };
  clients = [...clients];
  notify('clients');
  return clients[idx];
}

function deleteClient(id: string): boolean {
  const before = clients.length;
  clients = clients.filter(c => c.id !== id);
  if (clients.length < before) { notify('clients'); return true; }
  return false;
}

// ─── Build Methods ─────────────────────────────────────

function addBuild(data: Omit<Build, 'id' | 'buildId' | 'createdAt'>): Build {
  const id = 'BLD-' + generateId();
  const build: Build = { ...data, id, buildId: id, createdAt: now };
  builds = [build, ...builds];
  notify('builds');
  return build;
}

function deleteBuild(id: string): boolean {
  const before = builds.length;
  builds = builds.filter(b => b.id !== id);
  if (builds.length < before) { notify('builds'); return true; }
  return false;
}

// ─── Quality CRUD ──────────────────────────────────────

function updateQualityScore(id: string, updates: Partial<QualityScore>): QualityScore | null {
  const idx = qualityScores.findIndex(q => q.id === id);
  if (idx === -1) return null;
  qualityScores[idx] = { ...qualityScores[idx], ...updates, lastUpdated: now };
  qualityScores = [...qualityScores];
  notify('quality');
  return qualityScores[idx];
}

function createQualityRecommendation(data: Omit<QualityRecommendation, 'id' | 'createdAt' | 'updatedAt'>): QualityRecommendation {
  const rec: QualityRecommendation = { ...data, id: 'QR-' + generateId(), createdAt: now, updatedAt: now };
  qualityRecommendations = [...qualityRecommendations, rec];
  notify('qualityRecommendations');
  return rec;
}

function updateQualityRecommendation(id: string, updates: Partial<QualityRecommendation>): QualityRecommendation | null {
  const idx = qualityRecommendations.findIndex(r => r.id === id);
  if (idx === -1) return null;
  qualityRecommendations[idx] = { ...qualityRecommendations[idx], ...updates, updatedAt: now };
  qualityRecommendations = [...qualityRecommendations];
  notify('qualityRecommendations');
  return qualityRecommendations[idx];
}

function deleteQualityRecommendation(id: string): boolean {
  const before = qualityRecommendations.length;
  qualityRecommendations = qualityRecommendations.filter(r => r.id !== id);
  if (qualityRecommendations.length < before) { notify('qualityRecommendations'); return true; }
  return false;
}

// ─── Sales CRUD ────────────────────────────────────────

function createSalesDeal(data: Omit<SalesDeal, 'id' | 'createdAt' | 'updatedAt'>): SalesDeal {
  const deal: SalesDeal = { ...data, id: 'SD-' + generateId(), createdAt: now, updatedAt: now };
  salesDeals = [...salesDeals, deal];
  notify('sales');
  return deal;
}

function updateSalesDeal(id: string, updates: Partial<SalesDeal>): SalesDeal | null {
  const idx = salesDeals.findIndex(d => d.id === id);
  if (idx === -1) return null;
  salesDeals[idx] = { ...salesDeals[idx], ...updates, updatedAt: now };
  salesDeals = [...salesDeals];
  notify('sales');
  return salesDeals[idx];
}

function deleteSalesDeal(id: string): boolean {
  const before = salesDeals.length;
  salesDeals = salesDeals.filter(d => d.id !== id);
  if (salesDeals.length < before) { notify('sales'); return true; }
  return false;
}

// ─── Marketing CRUD ────────────────────────────────────

function createMarketingCampaign(data: Omit<MarketingCampaign, 'id' | 'createdAt' | 'updatedAt'>): MarketingCampaign {
  const campaign: MarketingCampaign = { ...data, id: 'MC-' + generateId(), createdAt: now, updatedAt: now };
  marketingCampaigns = [...marketingCampaigns, campaign];
  notify('marketing');
  return campaign;
}

function updateMarketingCampaign(id: string, updates: Partial<MarketingCampaign>): MarketingCampaign | null {
  const idx = marketingCampaigns.findIndex(c => c.id === id);
  if (idx === -1) return null;
  marketingCampaigns[idx] = { ...marketingCampaigns[idx], ...updates, updatedAt: now };
  marketingCampaigns = [...marketingCampaigns];
  notify('marketing');
  return marketingCampaigns[idx];
}

function deleteMarketingCampaign(id: string): boolean {
  const before = marketingCampaigns.length;
  marketingCampaigns = marketingCampaigns.filter(c => c.id !== id);
  if (marketingCampaigns.length < before) { notify('marketing'); return true; }
  return false;
}

// ─── Business Dev CRUD ─────────────────────────────────

function createBusinessDevOpp(data: Omit<BusinessDevOpportunity, 'id' | 'createdAt' | 'updatedAt'>): BusinessDevOpportunity {
  const opp: BusinessDevOpportunity = { ...data, id: 'BD-' + generateId(), createdAt: now, updatedAt: now };
  businessDevOpportunities = [...businessDevOpportunities, opp];
  notify('businessDev');
  return opp;
}

function updateBusinessDevOpp(id: string, updates: Partial<BusinessDevOpportunity>): BusinessDevOpportunity | null {
  const idx = businessDevOpportunities.findIndex(o => o.id === id);
  if (idx === -1) return null;
  businessDevOpportunities[idx] = { ...businessDevOpportunities[idx], ...updates, updatedAt: now };
  businessDevOpportunities = [...businessDevOpportunities];
  notify('businessDev');
  return businessDevOpportunities[idx];
}

function deleteBusinessDevOpp(id: string): boolean {
  const before = businessDevOpportunities.length;
  businessDevOpportunities = businessDevOpportunities.filter(o => o.id !== id);
  if (businessDevOpportunities.length < before) { notify('businessDev'); return true; }
  return false;
}

// ─── Meeting CRUD ──────────────────────────────────────

function createMeeting(data: Omit<Meeting, 'id' | 'meetingId' | 'createdAt' | 'updatedAt' | 'totalNotes' | 'totalTasks' | 'totalActionPoints'>): Meeting {
  const id = meetings.length + 1;
  const meeting: Meeting = { ...data, id, meetingId: 'MTG-' + generateId(), totalNotes: 0, totalTasks: 0, totalActionPoints: 0, createdAt: now, updatedAt: now };
  meetings = [...meetings, meeting];
  notify('meetings');
  return meeting;
}

function updateMeeting(id: number, updates: Partial<Meeting>): Meeting | null {
  const idx = meetings.findIndex(m => m.id === id);
  if (idx === -1) return null;
  meetings[idx] = { ...meetings[idx], ...updates, updatedAt: now };
  meetings = [...meetings];
  notify('meetings');
  return meetings[idx];
}

function deleteMeeting(id: number): boolean {
  const before = meetings.length;
  meetings = meetings.filter(m => m.id !== id);
  if (meetings.length < before) {
    // Cross-domain: delete related notes, tasks, action points
    const meetingId = `MTG-${id}`;
    notes = notes.filter(n => n.meetingId !== meetingId);
    notify('meetings');
    notify('notes');
    return true;
  }
  return false;
}

// ─── Note CRUD ─────────────────────────────────────────

function createNote(data: Omit<Note, 'id' | 'noteId' | 'createdAt' | 'updatedAt'>): Note {
  const id = notes.length + 1;
  const note: Note = { ...data, id, noteId: 'NOTE-' + generateId(), createdAt: now, updatedAt: now };
  notes = [...notes, note];
  notify('notes');
  return note;
}

function updateNote(id: number, updates: Partial<Note>): Note | null {
  const idx = notes.findIndex(n => n.id === id);
  if (idx === -1) return null;
  notes[idx] = { ...notes[idx], ...updates, updatedAt: now };
  notes = [...notes];
  notify('notes');
  return notes[idx];
}

function deleteNote(id: number): boolean {
  const before = notes.length;
  notes = notes.filter(n => n.id !== id);
  if (notes.length < before) { notify('notes'); return true; }
  return false;
}

// ─── Task CRUD ─────────────────────────────────────────

function createTask(data: Omit<Task, 'id' | 'taskId' | 'createdAt' | 'updatedAt'>): Task {
  const id = tasks.length + 1;
  const task: Task = { ...data, id, taskId: 'TASK-' + generateId(), createdAt: now, updatedAt: now };
  tasks = [...tasks, task];
  notify('tasks');
  return task;
}

function updateTask(id: number, updates: Partial<Task>): Task | null {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...updates, updatedAt: now };
  tasks = [...tasks];
  notify('tasks');
  return tasks[idx];
}

function deleteTask(id: number): boolean {
  const before = tasks.length;
  tasks = tasks.filter(t => t.id !== id);
  if (tasks.length < before) { notify('tasks'); return true; }
  return false;
}

// ─── Action Point CRUD ─────────────────────────────────

function createActionPoint(data: Omit<ActionPoint, 'id' | 'actionPointId' | 'createdAt' | 'updatedAt'>): ActionPoint {
  const id = actionPoints.length + 1;
  const ap: ActionPoint = { ...data, id, actionPointId: 'AP-' + generateId(), createdAt: now, updatedAt: now };
  actionPoints = [...actionPoints, ap];
  notify('actionPoints');
  return ap;
}

function updateActionPoint(id: number, updates: Partial<ActionPoint>): ActionPoint | null {
  const idx = actionPoints.findIndex(a => a.id === id);
  if (idx === -1) return null;
  actionPoints[idx] = { ...actionPoints[idx], ...updates, updatedAt: now };
  actionPoints = [...actionPoints];
  notify('actionPoints');
  return actionPoints[idx];
}

function deleteActionPoint(id: number): boolean {
  const before = actionPoints.length;
  actionPoints = actionPoints.filter(a => a.id !== id);
  if (actionPoints.length < before) { notify('actionPoints'); return true; }
  return false;
}

// ─── Integration CRUD ──────────────────────────────────

function updateIntegration(id: string, updates: Partial<Integration>): Integration | null {
  const idx = integrations.findIndex(i => i.id === id);
  if (idx === -1) return null;
  integrations[idx] = { ...integrations[idx], ...updates };
  integrations = [...integrations];
  notify('integrations');
  return integrations[idx];
}

// ─── Billing CRUD ──────────────────────────────────────

function createBillingInvoice(data: Omit<BillingInvoice, 'id' | 'createdAt'>): BillingInvoice {
  const invoice: BillingInvoice = { ...data, id: 'INV-' + generateId(), createdAt: now };
  billingInvoices = [...billingInvoices, invoice];
  notify('billing');
  return invoice;
}

function updateBillingInvoice(id: string, updates: Partial<BillingInvoice>): BillingInvoice | null {
  const idx = billingInvoices.findIndex(i => i.id === id);
  if (idx === -1) return null;
  billingInvoices[idx] = { ...billingInvoices[idx], ...updates };
  billingInvoices = [...billingInvoices];
  notify('billing');
  return billingInvoices[idx];
}

function deleteBillingInvoice(id: string): boolean {
  const before = billingInvoices.length;
  billingInvoices = billingInvoices.filter(i => i.id !== id);
  if (billingInvoices.length < before) { notify('billing'); return true; }
  return false;
}

// ─── Notification Methods ──────────────────────────────

function addNotification(data: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>): AppNotification {
  const notif: AppNotification = { ...data, id: 'NOT-' + generateId(), isRead: false, timestamp: now };
  notifications = [notif, ...notifications];
  notify('notifications');
  return notif;
}

function markNotificationRead(id: string): void {
  const idx = notifications.findIndex(n => n.id === id);
  if (idx !== -1) {
    notifications[idx] = { ...notifications[idx], isRead: true };
    notifications = [...notifications];
    notify('notifications');
  }
}

function markAllNotificationsRead(): void {
  notifications = notifications.map(n => ({ ...n, isRead: true }));
  notify('notifications');
}

function deleteNotification(id: string): boolean {
  const before = notifications.length;
  notifications = notifications.filter(n => n.id !== id);
  if (notifications.length < before) { notify('notifications'); return true; }
  return false;
}

// ─── Preferences ───────────────────────────────────────

function updatePreferences(updates: Partial<UserPreferences>): UserPreferences {
  preferences = { ...preferences, ...updates };
  notify('preferences');
  return preferences;
}

// ─── Activity Log ──────────────────────────────────────

function addActivity(data: Omit<ActivityLogEntry, 'id' | 'timestamp'>): ActivityLogEntry {
  const entry: ActivityLogEntry = { ...data, id: 'ACT-' + generateId(), timestamp: new Date().toISOString() };
  activityLog = [entry, ...activityLog].slice(0, 200); // Keep last 200
  notify('activity');
  return entry;
}

// ─── Team Config CRUD ──────────────────────────────────

function createTeam(data: Omit<TeamConfig, 'id'>): TeamConfig {
  const id = data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const team: TeamConfig = { ...data, id };
  teams = [...teams, team];
  notify('teams');
  return team;
}

function updateTeam(id: string, updates: Partial<TeamConfig>): TeamConfig | null {
  const idx = teams.findIndex(t => t.id === id);
  if (idx === -1) return null;
  teams[idx] = { ...teams[idx], ...updates };
  teams = [...teams];
  notify('teams');
  return teams[idx];
}

function deleteTeam(id: string): boolean {
  const before = teams.length;
  teams = teams.filter(t => t.id !== id);
  if (teams.length < before) { notify('teams'); return true; }
  return false;
}

// ─── Employee Utilization CRUD ─────────────────────────

function createEmployeeUtilization(data: Omit<EmployeeUtilization, 'id'>): EmployeeUtilization {
  const entry: EmployeeUtilization = { ...data, id: 'EU-' + generateId() };
  employeeUtilization = [...employeeUtilization, entry];
  notify('utilization');
  return entry;
}

function updateEmployeeUtilization(id: string, updates: Partial<EmployeeUtilization>): EmployeeUtilization | null {
  const idx = employeeUtilization.findIndex(e => e.id === id);
  if (idx === -1) return null;
  employeeUtilization[idx] = { ...employeeUtilization[idx], ...updates };
  employeeUtilization = [...employeeUtilization];
  notify('utilization');
  return employeeUtilization[idx];
}

function deleteEmployeeUtilization(id: string): boolean {
  const before = employeeUtilization.length;
  employeeUtilization = employeeUtilization.filter(e => e.id !== id);
  if (employeeUtilization.length < before) { notify('utilization'); return true; }
  return false;
}

// ─── Client Billability CRUD ──────────────────────────

function createClientBillability(data: Omit<ClientBillability, 'id'>): ClientBillability {
  const entry: ClientBillability = { ...data, id: 'CB-' + generateId() };
  clientBillability = [...clientBillability, entry];
  notify('utilization');
  return entry;
}

function updateClientBillability(id: string, updates: Partial<ClientBillability>): ClientBillability | null {
  const idx = clientBillability.findIndex(c => c.id === id);
  if (idx === -1) return null;
  clientBillability[idx] = { ...clientBillability[idx], ...updates };
  clientBillability = [...clientBillability];
  notify('utilization');
  return clientBillability[idx];
}

function deleteClientBillability(id: string): boolean {
  const before = clientBillability.length;
  clientBillability = clientBillability.filter(c => c.id !== id);
  if (clientBillability.length < before) { notify('utilization'); return true; }
  return false;
}

// ─── Unbillable Category CRUD ─────────────────────────

function createUnbillableCategory(data: Omit<UnbillableCategory, 'id'>): UnbillableCategory {
  const entry: UnbillableCategory = { ...data, id: 'UC-' + generateId() };
  unbillableCategories = [...unbillableCategories, entry];
  notify('utilization');
  return entry;
}

function updateUnbillableCategory(id: string, updates: Partial<UnbillableCategory>): UnbillableCategory | null {
  const idx = unbillableCategories.findIndex(c => c.id === id);
  if (idx === -1) return null;
  unbillableCategories[idx] = { ...unbillableCategories[idx], ...updates };
  unbillableCategories = [...unbillableCategories];
  notify('utilization');
  return unbillableCategories[idx];
}

function deleteUnbillableCategory(id: string): boolean {
  const before = unbillableCategories.length;
  unbillableCategories = unbillableCategories.filter(c => c.id !== id);
  if (unbillableCategories.length < before) { notify('utilization'); return true; }
  return false;
}

// ─── Billing Insight CRUD ─────────────────────────────

function createBillingInsight(data: Omit<BillingInsight, 'id'>): BillingInsight {
  const entry: BillingInsight = { ...data, id: 'BI-' + generateId() };
  billingInsights = [...billingInsights, entry];
  notify('utilization');
  return entry;
}

function updateBillingInsight(id: string, updates: Partial<BillingInsight>): BillingInsight | null {
  const idx = billingInsights.findIndex(i => i.id === id);
  if (idx === -1) return null;
  billingInsights[idx] = { ...billingInsights[idx], ...updates };
  billingInsights = [...billingInsights];
  notify('utilization');
  return billingInsights[idx];
}

function deleteBillingInsight(id: string): boolean {
  const before = billingInsights.length;
  billingInsights = billingInsights.filter(i => i.id !== id);
  if (billingInsights.length < before) { notify('utilization'); return true; }
  return false;
}

// ─── Team Members CRUD ─────────────────────────────────

function createTeamMember(data: Omit<TeamMember, 'id'>): TeamMember {
  const member: TeamMember = { ...data, id: 'TM-' + generateId() };
  teamMembers = [...teamMembers, member];
  notify('teamMembers');
  return member;
}

function updateTeamMember(id: string, updates: Partial<TeamMember>): TeamMember | null {
  const idx = teamMembers.findIndex(m => m.id === id);
  if (idx === -1) return null;
  teamMembers[idx] = { ...teamMembers[idx], ...updates };
  teamMembers = [...teamMembers];
  notify('teamMembers');
  return teamMembers[idx];
}

function deleteTeamMember(id: string): boolean {
  const before = teamMembers.length;
  teamMembers = teamMembers.filter(m => m.id !== id);
  if (teamMembers.length < before) { notify('teamMembers'); return true; }
  return false;
}

// ─── Reset to Defaults ─────────────────────────────────

function resetToDefaults(): void {
  clearAllPersistedData();
  currentUser = null;
  users = DEFAULT_USERS;
  teams = DEFAULT_TEAMS;
  teamMembers = DEFAULT_TEAM_MEMBERS;
  supportTickets = DEFAULT_SUPPORT_TICKETS;
  projects = DEFAULT_PROJECTS;
  clients = DEFAULT_CLIENTS;
  builds = DEFAULT_BUILDS;
  qualityScores = DEFAULT_QUALITY_SCORES;
  qualityRecommendations = DEFAULT_QUALITY_RECOMMENDATIONS;
  salesDeals = DEFAULT_SALES_DEALS;
  salesMetricsData = DEFAULT_SALES_METRICS;
  marketingCampaigns = DEFAULT_MARKETING_CAMPAIGNS;
  marketingMetricsData = DEFAULT_MARKETING_METRICS;
  businessDevOpportunities = DEFAULT_BUSINESSDEV_OPPORTUNITIES;
  businessDevMetricsData = DEFAULT_BUSINESSDEV_METRICS;
  meetings = DEFAULT_MEETINGS;
  notes = DEFAULT_NOTES;
  tasks = DEFAULT_TASKS;
  actionPoints = DEFAULT_ACTION_POINTS;
  integrations = DEFAULT_INTEGRATIONS;
  billingInvoices = DEFAULT_BILLING_INVOICES;
  billingMetricsData = DEFAULT_BILLING_METRICS;
  employeeUtilization = DEFAULT_EMPLOYEE_UTILIZATION;
  clientBillability = DEFAULT_CLIENT_BILLABILITY;
  unbillableCategories = DEFAULT_UNBILLABLE_CATEGORIES;
  billingInsights = DEFAULT_BILLING_INSIGHTS;
  notifications = DEFAULT_NOTIFICATIONS;
  preferences = DEFAULT_PREFERENCES;
  activityLog = DEFAULT_ACTIVITY_LOG;
  // Notify all slices
  sliceNames.forEach(s => subscribers[s].forEach(fn => fn()));
}

// ─── Currency Formatting ───────────────────────────────

/**
 * Format a number as a currency string using the user's selected currency.
 * @param value - The numeric amount (always stored internally as USD-equivalent)
 * @param opts.compact - Use compact notation (e.g. $2.4M instead of $2,400,000)
 * @param opts.decimals - Number of decimal places (default: 0 for compact, 2 otherwise)
 * @param opts.showCode - Append currency code (e.g. "USD") after the formatted value
 */
function formatCurrency(
  value: number,
  opts: { compact?: boolean; decimals?: number; showCode?: boolean } = {}
): string {
  const currencyCode = preferences.currency || 'USD';
  const config = SUPPORTED_CURRENCIES.find(c => c.code === currencyCode) || SUPPORTED_CURRENCIES[0];

  if (opts.compact) {
    const absValue = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    let suffix = '';
    let scaled = absValue;

    if (absValue >= 1_000_000_000) {
      scaled = absValue / 1_000_000_000;
      suffix = 'B';
    } else if (absValue >= 1_000_000) {
      scaled = absValue / 1_000_000;
      suffix = 'M';
    } else if (absValue >= 1_000) {
      scaled = absValue / 1_000;
      suffix = 'K';
    }

    const decimals = opts.decimals ?? (suffix ? 1 : 0);
    const formatted = scaled.toFixed(decimals);
    const result = `${sign}${config.symbol}${formatted}${suffix}`;
    return opts.showCode ? `${result} ${currencyCode}` : result;
  }

  try {
    const formatted = new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: opts.decimals ?? 0,
      maximumFractionDigits: opts.decimals ?? 0,
    }).format(value);
    return opts.showCode ? `${formatted} ${currencyCode}` : formatted;
  } catch {
    // Fallback
    const formatted = `${config.symbol}${value.toLocaleString()}`;
    return opts.showCode ? `${formatted} ${currencyCode}` : formatted;
  }
}

/**
 * Get just the currency symbol for the currently selected currency.
 */
function getCurrencySymbol(): string {
  const currencyCode = preferences.currency || 'USD';
  const config = SUPPORTED_CURRENCIES.find(c => c.code === currencyCode) || SUPPORTED_CURRENCIES[0];
  return config.symbol;
}

// ─── Computed Getters ──────────────────────────────────

function getTeamById(id: string): TeamConfig | undefined {
  return teams.find(t => t.id === id);
}

function getTeamColor(teamId: string): string {
  const team = getTeamById(teamId);
  if (!team && import.meta.env.DEV) {
    console.warn(`[appStore] getTeamColor: team "${teamId}" not found in store. Using fallback.`);
  }
  return team?.color || '#6B7280';
}

function getTeamBgColorClass(teamId: string): string {
  const team = getTeamById(teamId);
  if (!team && import.meta.env.DEV) {
    console.warn(`[appStore] getTeamBgColorClass: team "${teamId}" not found in store. Using fallback.`);
  }
  return team?.bgColor || 'bg-gray-100';
}

function getTeamTextColorClass(teamId: string): string {
  const team = getTeamById(teamId);
  if (!team && import.meta.env.DEV) {
    console.warn(`[appStore] getTeamTextColorClass: team "${teamId}" not found in store. Using fallback.`);
  }
  return team?.textColor || 'text-gray-800';
}

function getTeamBorderColorClass(teamId: string): string {
  const team = getTeamById(teamId);
  if (!team && import.meta.env.DEV) {
    console.warn(`[appStore] getTeamBorderColorClass: team "${teamId}" not found in store. Using fallback.`);
  }
  return team?.borderColor || 'border-gray-300';
}

function getTeamMembers(teamId: string): TeamMember[] {
  return teamMembers.filter(m => m.teamId === teamId);
}

function getUsersByRole(role: UserRole): User[] {
  return users.filter(u => u.role === role);
}

function getTicketsByStatus(status: SupportTicket['status']): SupportTicket[] {
  return supportTickets.filter(t => t.status === status);
}

function getProjectsByStatus(status: Project['status']): Project[] {
  return projects.filter(p => p.status === status);
}

function getClientsByStatus(status: Client['status']): Client[] {
  return clients.filter(c => c.status === status);
}

function getDealsByStage(stage: SalesDeal['stage']): SalesDeal[] {
  return salesDeals.filter(d => d.stage === stage);
}

function getTasksByTeam(teamId: string): Task[] {
  return tasks.filter(t => t.teamId === teamId);
}

function getTasksByStatus(status: string): Task[] {
  return tasks.filter(t => t.status === status);
}

function getMeetingsByTeam(teamId: string): Meeting[] {
  return meetings.filter(m => m.teamId === teamId);
}

function generateTimeSeriesData(days: number = 14): Array<{ date: string; tickets: number; resolved: number; projects: number; builds: number; clients: number }> {
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toISOString().split('T')[0],
      tickets: Math.floor(Math.random() * 20) + 10,
      resolved: Math.floor(Math.random() * 15) + 8,
      projects: Math.floor(Math.random() * 5) + 2,
      builds: Math.floor(Math.random() * 10) + 5,
      clients: Math.floor(Math.random() * 3) + 1,
    });
  }
  return data;
}

// ─── Public API ────────────────────────────────────────

export const appStore = {
  // Reactive state getters
  get currentUser() { return currentUser; },
  get users() { return users; },
  get teams() { return teams; },
  get teamMembers() { return teamMembers; },
  get supportTickets() { return supportTickets; },
  get projects() { return projects; },
  get clients() { return clients; },
  get builds() { return builds; },
  get qualityScores() { return qualityScores; },
  get qualityRecommendations() { return qualityRecommendations; },
  get salesDeals() { return salesDeals; },
  get salesMetrics() { return salesMetricsData; },
  get marketingCampaigns() { return marketingCampaigns; },
  get marketingMetrics() { return marketingMetricsData; },
  get businessDevOpportunities() { return businessDevOpportunities; },
  get businessDevMetrics() { return businessDevMetricsData; },
  get meetings() { return meetings; },
  get notes() { return notes; },
  get tasks() { return tasks; },
  get actionPoints() { return actionPoints; },
  get integrations() { return integrations; },
  get billingInvoices() { return billingInvoices; },
  get billingMetrics() { return billingMetricsData; },
  get employeeUtilization() { return employeeUtilization; },
  get clientBillability() { return clientBillability; },
  get unbillableCategories() { return unbillableCategories; },
  get billingInsights() { return billingInsights; },
  get notifications() { return notifications; },
  get preferences() { return preferences; },
  get activityLog() { return activityLog; },

  // Computed getters
  get unreadNotificationCount() { return notifications.filter(n => !n.isRead).length; },
  get openTicketCount() { return supportTickets.filter(t => t.status === 'Open').length; },
  get activeProjectCount() { return projects.filter(p => p.status === 'InProgress').length; },
  get activeClientCount() { return clients.filter(c => c.status === 'Active').length; },
  get pipelineValue() { return salesDeals.filter(d => !['Closed Won', 'Closed Lost'].includes(d.stage)).reduce((sum, d) => sum + d.value, 0); },
  get avgUtilizationRate() { return employeeUtilization.length > 0 ? Math.round(employeeUtilization.reduce((sum, e) => sum + e.utilizationRate, 0) / employeeUtilization.length) : 0; },
  get employeesAboveTarget() { return employeeUtilization.filter(e => e.utilizationRate >= 80).length; },

  getTeamById,
  getTeamColor,
  getTeamBgColorClass,
  getTeamTextColorClass,
  getTeamBorderColorClass,
  getTeamMembers,
  getUsersByRole,
  getTicketsByStatus,
  getProjectsByStatus,
  getClientsByStatus,
  getDealsByStage,
  getTasksByTeam,
  getTasksByStatus,
  getMeetingsByTeam,
  generateTimeSeriesData,
  formatCurrency,
  getCurrencySymbol,

  // Auth mutations
  login,
  loginByRole,
  logout,

  // CRUD mutations (called by API layer only)
  createUser, updateUser, deleteUser,
  createSupportTicket, updateSupportTicket, deleteSupportTicket,
  createProject, updateProject, deleteProject,
  createClient, updateClient, deleteClient,
  addBuild, deleteBuild,
  updateQualityScore,
  createQualityRecommendation, updateQualityRecommendation, deleteQualityRecommendation,
  createSalesDeal, updateSalesDeal, deleteSalesDeal,
  createMarketingCampaign, updateMarketingCampaign, deleteMarketingCampaign,
  createBusinessDevOpp, updateBusinessDevOpp, deleteBusinessDevOpp,
  createMeeting, updateMeeting, deleteMeeting,
  createNote, updateNote, deleteNote,
  createTask, updateTask, deleteTask,
  createActionPoint, updateActionPoint, deleteActionPoint,
  updateIntegration,
  createBillingInvoice, updateBillingInvoice, deleteBillingInvoice,
  addNotification, markNotificationRead, markAllNotificationsRead, deleteNotification,
  updatePreferences,
  addActivity,
  createTeam, updateTeam, deleteTeam,
  createTeamMember, updateTeamMember, deleteTeamMember,
  createEmployeeUtilization, updateEmployeeUtilization, deleteEmployeeUtilization,
  createClientBillability, updateClientBillability, deleteClientBillability,
  createUnbillableCategory, updateUnbillableCategory, deleteUnbillableCategory,
  createBillingInsight, updateBillingInsight, deleteBillingInsight,
  resetToDefaults,

  // Pub/sub
  subscribe(slice: Slice, listener: Listener): () => void {
    subscribers[slice].add(listener);
    return () => subscribers[slice].delete(listener);
  },
};
