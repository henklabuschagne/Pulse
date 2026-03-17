import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Progress } from '@/app/components/ui/progress';
import { useAppStore } from '@/app/hooks/useAppStore';
import type { EmployeeUtilization, ClientBillability, UnbillableCategory, BillingInsight } from '@/app/lib/appStore';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  Users,
  Building2,
  Target,
  Zap,
  Lightbulb,
  ArrowRight,
  Search,
  Filter,
  ChevronRight,
  BarChart3,
  PieChart,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from 'recharts';

import { ChartControls, type ChartType as ChartTypeOption } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

type FilterType = 'all' | 'employee' | 'client' | 'team';

interface BillingData {
  month: string;
  billable: number;
  unbillable: number;
  revenue: number;
}

export function BillingOverview() {
  const {
    teams,
    billingMetrics: storeBillingMetrics,
    employeeUtilization: employees,
    clientBillability: clients,
    unbillableCategories,
    billingInsights: insights,
    reads,
  } = useAppStore('teams', 'billing', 'billingMetrics', 'utilization', 'preferences');
  const fc = reads.formatCurrency;

  const [billingChartType, setBillingChartType, timeRange, setTimeRange] =
    useChartPreferences('billing-trend', { chartType: 'area' as ChartTypeOption, timeRange: '12M' as const });
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [isDrilldownOpen, setIsDrilldownOpen] = useState(false);
  const [drilldownData, setDrilldownData] = useState<any>(null);

  // Shared axis/grid/tooltip/legend props for all chart types
  const xAxisProps = {
    dataKey: "month" as const,
    tick: { fontSize: 12 },
    tickLine: false,
    axisLine: { stroke: '#e2e8f0' },
    angle: timeRange === '5Y' ? -45 : 0,
    textAnchor: (timeRange === '5Y' ? 'end' : 'middle') as 'end' | 'middle',
    height: timeRange === '5Y' ? 80 : 30,
  };
  const yAxisProps = { tick: { fontSize: 12 }, tickLine: false, axisLine: { stroke: '#e2e8f0' } };
  const tooltipStyle = { backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' };

  // Generate time series data based on selected range
  const billingData = useMemo((): BillingData[] => {
    const data: BillingData[] = [];
    const now = new Date();
    let monthsToGenerate = 0;

    switch (timeRange) {
      case '6M': monthsToGenerate = 6; break;
      case '12M': monthsToGenerate = 12; break;
      case '2Y': monthsToGenerate = 24; break;
      case '5Y': monthsToGenerate = 60; break;
    }

    // Seeded random for stable data across renders
    let seed = 12345;
    const sRand = () => {
      seed = (seed * 16807 + 0) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = monthsToGenerate - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      // Always include year to guarantee unique x-axis keys
      const monthYear = date.toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit'
      });

      // Generate realistic data with improving trend
      const billable = 120 + sRand() * 40 + (monthsToGenerate - i) * 2;
      const unbillable = 40 - (monthsToGenerate - i) * 0.5 + sRand() * 10;

      data.push({
        month: monthYear,
        billable: Math.round(billable),
        unbillable: Math.max(5, Math.round(unbillable)),
        revenue: Math.round(billable * 150 + sRand() * 5000)
      });
    }

    return data;
  }, [timeRange]);

  // Calculate summary metrics
  const totalBillable = billingData.reduce((sum, d) => sum + d.billable, 0);
  const totalUnbillable = billingData.reduce((sum, d) => sum + d.unbillable, 0);
  const totalRevenue = billingData.reduce((sum, d) => sum + d.revenue, 0);
  const billabilityRate = Math.round((totalBillable / (totalBillable + totalUnbillable)) * 100);
  const avgMonthlyRevenue = Math.round(totalRevenue / billingData.length);

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity': return Target;
      case 'risk': return AlertTriangle;
      case 'recommendation': return Lightbulb;
      case 'success': return CheckCircle2;
      default: return Zap;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'opportunity': return 'text-brand-success bg-brand-success-light border-brand-success-mid';
      case 'risk': return 'text-brand-error bg-brand-error-light border-brand-error-mid';
      case 'recommendation': return 'text-brand-primary bg-brand-primary-light border-brand-secondary';
      case 'success': return 'text-brand-success bg-brand-success-light border-brand-success-mid';
      default: return 'text-foreground/80 bg-muted border-border';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-brand-success';
      case 'good': return 'bg-brand-primary';
      case 'warning': return 'bg-brand-warning';
      case 'critical': return 'bg-brand-error';
      default: return 'bg-muted-foreground';
    }
  };

  const handleEmployeeDrilldown = (employee: EmployeeUtilization) => {
    setDrilldownData({
      type: 'employee',
      data: employee,
      unbillableBreakdown: [
        { category: 'Internal Meetings', hours: Math.round(employee.unbillableHours * 0.35) },
        { category: 'Administrative', hours: Math.round(employee.unbillableHours * 0.25) },
        { category: 'Training', hours: Math.round(employee.unbillableHours * 0.20) },
        { category: 'Proposals', hours: Math.round(employee.unbillableHours * 0.15) },
        { category: 'Other', hours: Math.round(employee.unbillableHours * 0.05) },
      ]
    });
    setIsDrilldownOpen(true);
  };

  const handleClientDrilldown = (client: ClientBillability) => {
    setDrilldownData({
      type: 'client',
      data: client,
      projectBreakdown: [
        { project: 'Implementation Phase 1', billable: 145, unbillable: 12 },
        { project: 'Support & Maintenance', billable: 98, unbillable: 8 },
        { project: 'Custom Development', billable: 67, unbillable: 25 },
        { project: 'Consulting Sessions', billable: 45, unbillable: 5 },
      ]
    });
    setIsDrilldownOpen(true);
  };

  const getFilterOptions = () => {
    switch (filterType) {
      case 'employee':
        return employees.map(e => ({ value: e.id, label: e.name }));
      case 'client':
        return clients.map(c => ({ value: c.id, label: c.name }));
      case 'team':
        return teams.map(t => ({ value: t.id, label: t.name }));
      default:
        return [];
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Billing Overview</h1>
          <p className="text-muted-foreground">
            Track billable utilization, identify unbillable gaps, and optimize revenue opportunities
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Filter Type */}
          <Select value={filterType} onValueChange={(value: FilterType) => {
            setFilterType(value);
            setSelectedFilter('all');
          }}>
            <SelectTrigger className="w-40">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Data</SelectItem>
              <SelectItem value="employee">By Employee</SelectItem>
              <SelectItem value="client">By Client</SelectItem>
              <SelectItem value="team">By Team</SelectItem>
            </SelectContent>
          </Select>

          {/* Specific Filter */}
          {filterType !== 'all' && (
            <Select value={selectedFilter} onValueChange={setSelectedFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder={`Select ${filterType}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All {filterType}s</SelectItem>
                {getFilterOptions().map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-brand-primary">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Billability Rate</p>
              <Target className="h-5 w-5 text-brand-primary" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{billabilityRate}%</p>
              <div className="flex items-center text-brand-success mb-1">
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm font-medium">+3%</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Industry target: 80%</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-brand-success">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <DollarSign className="h-5 w-5 text-brand-success" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{fc(totalRevenue, { compact: true })}</p>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {fc(avgMonthlyRevenue, { compact: true })} avg/month
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-brand-warning">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Unbillable Hours</p>
              <AlertTriangle className="h-5 w-5 text-brand-warning" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{totalUnbillable}</p>
              <span className="text-sm text-muted-foreground mb-1">hrs</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {fc(totalUnbillable * 150, { compact: true })} potential revenue
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-brand-secondary">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Avg Utilization</p>
              <Users className="h-5 w-5 text-brand-secondary" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">
                {Math.round(employees.reduce((sum, e) => sum + e.utilizationRate, 0) / employees.length)}%
              </p>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {employees.filter(e => e.utilizationRate >= 80).length}/{employees.length} above 80%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Billable vs Unbillable Trend */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Billable vs Unbillable Hours Trend</CardTitle>
              <CardDescription>
                Track billing efficiency over time and identify patterns
              </CardDescription>
            </div>
            <ChartControls
              chartType={billingChartType}
              onChartTypeChange={setBillingChartType}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange as (range: any) => void}
            />
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer key={`billing-trend-${billingChartType}-${timeRange}`} width="100%" height={350}>
            {billingChartType === 'area' ? (
              <AreaChart data={billingData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis {...xAxisProps} />
                <YAxis {...yAxisProps} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                <Area type="monotone" dataKey="billable" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} name="Billable Hours" />
                <Area type="monotone" dataKey="unbillable" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} strokeWidth={2} name="Unbillable Hours" />
              </AreaChart>
            ) : billingChartType === 'line' ? (
              <LineChart data={billingData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis {...xAxisProps} />
                <YAxis {...yAxisProps} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                <Line type="monotone" dataKey="billable" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Billable Hours" />
                <Line type="monotone" dataKey="unbillable" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} name="Unbillable Hours" />
              </LineChart>
            ) : (
              <BarChart data={billingData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis {...xAxisProps} />
                <YAxis {...yAxisProps} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                <Bar dataKey="billable" fill="#10b981" name="Billable Hours" radius={[4, 4, 0, 0]} />
                <Bar dataKey="unbillable" fill="#ef4444" name="Unbillable Hours" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Tabs defaultValue="insights" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="employees">Employee Utilization</TabsTrigger>
          <TabsTrigger value="clients">Client Billability</TabsTrigger>
          <TabsTrigger value="categories">Unbillable Analysis</TabsTrigger>
        </TabsList>

        {/* AI Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-brand-warning" />
                AI-Powered Insights & Recommendations
              </CardTitle>
              <CardDescription>
                Data-driven opportunities to improve billability and revenue
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {insights.map((insight) => {
                const Icon = getInsightIcon(insight.type);
                return (
                  <div
                    key={insight.id}
                    className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-white/60">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-base">{insight.title}</h3>
                          <Badge
                            variant={insight.priority === 'high' ? 'default' : 'secondary'}
                            className={
                              insight.priority === 'high'
                                ? 'bg-brand-error'
                                : insight.priority === 'medium'
                                ? 'bg-brand-warning'
                                : 'bg-muted-foreground'
                            }
                          >
                            {insight.priority} priority
                          </Badge>
                        </div>
                        <p className="text-sm mb-3 opacity-90">{insight.description}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="flex items-start gap-2">
                            <DollarSign className="h-4 w-4 mt-0.5" />
                            <div>
                              <p className="text-xs font-medium">Expected Impact</p>
                              <p className="text-sm font-semibold">{insight.impact}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <ArrowRight className="h-4 w-4 mt-0.5" />
                            <div>
                              <p className="text-xs font-medium">Recommended Action</p>
                              <p className="text-sm">{insight.action}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Employee Utilization Tab */}
        <TabsContent value="employees" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Employee Utilization Analysis</CardTitle>
              <CardDescription>
                Individual billability performance and drill-down
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {employees.map((employee) => (
                  <div
                    key={employee.id}
                    className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleEmployeeDrilldown(employee)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-1 h-16 rounded"
                          style={{ backgroundColor: employee.teamColor }}
                        />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{employee.name}</h3>
                            <Badge variant="outline" style={{ color: employee.teamColor, borderColor: employee.teamColor }}>
                              {employee.teamName}
                            </Badge>
                            {employee.trend === 'up' && (
                              <Badge className="bg-brand-error-light text-brand-success border-brand-success-mid">
                                <TrendingUp className="h-3 w-3 mr-1" />
                                Improving
                              </Badge>
                            )}
                            {employee.trend === 'down' && (
                              <Badge className="bg-brand-error-light text-brand-error border-brand-error-mid">
                                <TrendingDown className="h-3 w-3 mr-1" />
                                Declining
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Utilization: {employee.utilizationRate}%</span>
                            <span>Revenue: {fc(employee.revenueGenerated)}</span>
                            <span>Unbillable: {employee.unbillableHours}hrs</span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-brand-secondary" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Billable: {employee.billableHours}hrs</span>
                        <span className="text-muted-foreground">
                          Unbillable: {employee.unbillableHours}hrs
                        </span>
                      </div>
                      <div className="relative">
                        <Progress value={employee.utilizationRate} className="h-2" />
                        <div
                          className={`absolute top-0 left-0 h-2 rounded-full transition-all ${
                            employee.utilizationRate >= 90
                              ? 'bg-brand-success'
                              : employee.utilizationRate >= 80
                              ? 'bg-brand-primary'
                              : employee.utilizationRate >= 70
                              ? 'bg-brand-warning'
                              : 'bg-brand-error'
                          }`}
                          style={{ width: `${employee.utilizationRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Client Billability Tab */}
        <TabsContent value="clients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Client Billability Performance</CardTitle>
              <CardDescription>
                Identify clients with billability issues and optimization opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {clients.map((client) => (
                  <div
                    key={client.id}
                    className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleClientDrilldown(client)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3 flex-1">
                        <Building2 className="h-8 w-8 text-brand-secondary" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{client.name}</h3>
                            <Badge
                              variant="outline"
                              className={
                                client.status === 'excellent'
                                  ? 'bg-brand-success-light text-brand-success border-brand-success-mid'
                                  : client.status === 'good'
                                  ? 'bg-brand-primary-light text-brand-primary border-brand-secondary'
                                  : client.status === 'warning'
                                  ? 'bg-brand-warning-light text-brand-warning border-brand-warning-mid'
                                  : 'bg-brand-error-light text-brand-error border-brand-error-mid'
                              }
                            >
                              {client.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Billability: {client.billabilityRate}%</span>
                            <span>Revenue: {fc(client.revenue)}</span>
                            <span>
                              {client.billableHours}hrs billable / {client.unbillableHours}hrs unbillable
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-brand-secondary" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="relative">
                        <Progress value={client.billabilityRate} className="h-2" />
                        <div
                          className={`absolute top-0 left-0 h-2 rounded-full ${getStatusColor(client.status)}`}
                          style={{ width: `${client.billabilityRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Unbillable Categories Tab */}
        <TabsContent value="categories" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Unbillable Time Distribution</CardTitle>
                <CardDescription>Where non-billable hours are being spent</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={unbillableCategories}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, percentage }) => `${category} ${percentage}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="hours"
                    >
                      {unbillableCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Detailed Breakdown</CardTitle>
                <CardDescription>Hours and potential revenue impact</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {unbillableCategories.map((category) => (
                    <div key={category.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="text-sm font-medium">{category.category}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">{category.hours} hrs</p>
                          <p className="text-xs text-muted-foreground">
                            {fc(category.hours * 150, { compact: true })} potential
                          </p>
                        </div>
                      </div>
                      <Progress value={category.percentage} className="h-1" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Actionable Recommendations (dynamic from store) */}
          <Card>
            <CardHeader>
              <CardTitle>Category-Specific Recommendations</CardTitle>
              <CardDescription>Auto-generated from unbillable category data, sorted by severity</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[...unbillableCategories]
                .filter(cat => cat.recommendation)
                .sort((a, b) => {
                  const order = { critical: 0, high: 1, medium: 2, low: 3 };
                  return (order[a.severity || 'low'] ?? 3) - (order[b.severity || 'low'] ?? 3);
                })
                .map((cat) => {
                  const severityStyles: Record<string, { bg: string; border: string; text: string; heading: string; icon: typeof AlertTriangle }> = {
                    critical: { bg: 'bg-brand-error-light', border: 'border-brand-error-mid', text: 'text-brand-error', heading: 'text-brand-error', icon: AlertTriangle },
                    high: { bg: 'bg-brand-warning-light', border: 'border-brand-warning-mid', text: 'text-brand-warning', heading: 'text-brand-warning', icon: Zap },
                    medium: { bg: 'bg-brand-primary-light', border: 'border-brand-secondary', text: 'text-brand-primary', heading: 'text-brand-main', icon: Lightbulb },
                    low: { bg: 'bg-muted', border: 'border-border', text: 'text-foreground/80', heading: 'text-foreground', icon: CheckCircle2 },
                  };
                  const style = severityStyles[cat.severity || 'low'] || severityStyles.low;
                  const Icon = style.icon;

                  return (
                    <div key={cat.id} className={`p-3 ${style.bg} border ${style.border} rounded-lg`}>
                      <div className="flex items-start gap-2">
                        <Icon className={`h-5 w-5 ${style.text} mt-0.5`} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className={`font-medium text-sm ${style.heading}`}>
                              {cat.category} ({cat.hours}hrs)
                            </p>
                            <Badge variant="outline" className={`text-xs ${style.text} ${style.border}`}>
                              {cat.severity || 'low'}
                            </Badge>
                          </div>
                          <p className={`text-xs ${style.text} mt-1`}>
                            {cat.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              {unbillableCategories.filter(c => c.recommendation).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No recommendations available. Add recommendations to unbillable categories.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Drilldown Dialog */}
      <Dialog open={isDrilldownOpen} onOpenChange={setIsDrilldownOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {drilldownData?.type === 'employee' ? (
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {drilldownData.data.name} - Detailed Analysis
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  {drilldownData?.data.name} - Project Breakdown
                </div>
              )}
            </DialogTitle>
            <DialogDescription>
              {drilldownData?.type === 'employee'
                ? 'Unbillable time breakdown and recommendations'
                : 'Project-level billability analysis'}
            </DialogDescription>
          </DialogHeader>

          {drilldownData?.type === 'employee' && (
            <div className="space-y-6 py-4">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Utilization</p>
                    <p className="text-2xl font-bold">
                      {drilldownData.data.utilizationRate}%
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Unbillable</p>
                    <p className="text-2xl font-bold">
                      {drilldownData.data.unbillableHours}hrs
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Lost Revenue</p>
                    <p className="text-2xl font-bold">
                      {fc(drilldownData.data.unbillableHours * 150)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Unbillable Breakdown */}
              <div>
                <h3 className="font-semibold mb-3">Unbillable Time Breakdown</h3>
                <div className="space-y-2">
                  {drilldownData.unbillableBreakdown.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm">{item.category}</span>
                      <span className="text-sm font-semibold">{item.hours} hrs</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div className="p-4 bg-brand-primary-light border border-brand-secondary rounded-lg">
                <h4 className="font-semibold text-sm text-brand-main mb-2">
                  Recommendations to Improve
                </h4>
                <ul className="space-y-1 text-xs text-brand-primary">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                    <span>Reduce meeting attendance by 25% - focus on essential meetings only</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                    <span>Delegate or automate administrative tasks where possible</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                    <span>Schedule training during low-demand periods</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {drilldownData?.type === 'client' && (
            <div className="space-y-6 py-4">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Billability</p>
                    <p className="text-2xl font-bold">
                      {drilldownData.data.billabilityRate}%
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Revenue</p>
                    <p className="text-2xl font-bold">
                      {fc(drilldownData.data.revenue, { compact: true })}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Unbillable</p>
                    <p className="text-2xl font-bold">
                      {drilldownData.data.unbillableHours}hrs
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Project Breakdown */}
              <div>
                <h3 className="font-semibold mb-3">Project-Level Analysis</h3>
                <div className="space-y-2">
                  {drilldownData.projectBreakdown.map((project: any, idx: number) => (
                    <div key={idx} className="p-3 border rounded-lg">
                      <p className="font-medium text-sm mb-2">{project.project}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Billable: {project.billable}hrs</span>
                        <span>Unbillable: {project.unbillable}hrs</span>
                        <span className="font-semibold">
                          {Math.round((project.billable / (project.billable + project.unbillable)) * 100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              {drilldownData.data.status === 'warning' || drilldownData.data.status === 'critical' ? (
                <div className="p-4 bg-brand-warning-light border border-brand-warning-mid rounded-lg">
                  <h4 className="font-semibold text-sm text-brand-warning mb-2">
                    Action Required
                  </h4>
                  <ul className="space-y-1 text-xs text-brand-warning">
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <span>Review contract scope - potential scope creep detected</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <span>Implement change order process for out-of-scope work</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <span>Schedule contract renegotiation meeting</span>
                    </li>
                  </ul>
                </div>
              ) : (
                <div className="p-4 bg-brand-success-light border border-brand-success-mid rounded-lg">
                  <h4 className="font-semibold text-sm text-brand-success mb-2">
                    ✓ Healthy Client Relationship
                  </h4>
                  <p className="text-xs text-brand-success">
                    This client shows strong billability rates. Continue current practices and
                    consider as model for other client engagements.
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}