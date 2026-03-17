import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, Target, Users } from 'lucide-react';
import { Badge } from '@/app/components/ui/badge';
import { TeamGoalsWidget } from '@/app/components/teams/TeamGoalsWidget';
import { useAppStore } from '@/app/hooks/useAppStore';
import { useMemo } from 'react';
import { ChartControls, getTimeRangeMonths, seededRandom, type ChartType, type TimeRange } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

export function SalesDashboard() {
  const { salesDeals, salesMetrics, reads } = useAppStore('sales', 'salesMetrics', 'teams', 'preferences');
  const fc = reads.formatCurrency;
  const TEAM_COLOR = reads.getTeamColor('sales');
  const [pipelineChartType, setPipelineChartType] =
    useChartPreferences('sales-pipeline', { chartType: 'bar' as ChartType });
  const [revenueChartType, setRevenueChartType, revenueTimeRange, setRevenueTimeRange] =
    useChartPreferences('sales-revenue', { chartType: 'line' as ChartType, timeRange: '6M' as TimeRange });

  const mockMilestones = [
    {
      id: 'M-SALES-1',
      title: 'Q1 Revenue Target',
      targetValue: 200000,
      metric: 'performance' as const,
      targetDate: new Date('2026-03-31'),
      teamId: 'sales',
      color: '#EC4899',
      status: 'active' as const
    },
  ];

  // Compute pipeline data from store
  const stages = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won'] as const;
  const pipelineData = stages.map(stage => ({
    stage,
    count: salesDeals.filter(d => d.stage === stage).length,
    value: salesDeals.filter(d => d.stage === stage).reduce((sum, d) => sum + d.value, 0),
  }));

  const totalPipeline = salesDeals.filter(d => !['Closed Won', 'Closed Lost'].includes(d.stage)).reduce((sum, d) => sum + d.value, 0);
  const wonDeals = salesDeals.filter(d => d.stage === 'Closed Won');
  const totalDeals = salesDeals.filter(d => d.stage !== 'Closed Lost').length;
  const winRate = totalDeals > 0 ? Math.round((wonDeals.length / totalDeals) * 100) : 0;

  const monthlyRevenue = useMemo(() => {
    const months = getTimeRangeMonths(revenueTimeRange);
    const rand = seededRandom(77);
    return months.map(month => ({
      month,
      revenue: Math.floor(rand() * 80000) + 120000,
      target: 150000,
    }));
  }, [revenueTimeRange]);

  // Top deals from store
  const topDeals = salesDeals
    .filter(d => !['Closed Won', 'Closed Lost'].includes(d.stage))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div 
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: TEAM_COLOR + '20' }}
        >
          <TrendingUp className="h-6 w-6" style={{ color: TEAM_COLOR }} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sales Dashboard</h1>
          <p className="text-gray-600">Pipeline, revenue, and deal tracking</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pipeline</CardTitle>
            <DollarSign className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fc(totalPipeline, { compact: true })}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-success">↑ {salesMetrics.revenueChange}%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <TrendingUp className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fc(salesMetrics.totalRevenue, { compact: true })}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-success">{salesMetrics.quotaAttainment}%</span> of target
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Deals</CardTitle>
            <Target className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{salesMetrics.totalDeals}</div>
            <p className="text-xs text-muted-foreground">
              Across all pipeline stages
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <Users className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{salesMetrics.conversionRate}%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-success">↑ 5%</span> from last quarter
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pipeline by Stage */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Sales Pipeline by Stage</CardTitle>
              <ChartControls
                chartType={pipelineChartType}
                onChartTypeChange={setPipelineChartType}
              />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer key={`pipeline-${pipelineChartType}`} width="100%" height={300}>
              {pipelineChartType === 'bar' ? (
                <BarChart data={pipelineData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="stage" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Bar dataKey="value" fill={TEAM_COLOR} radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : pipelineChartType === 'line' ? (
                <LineChart data={pipelineData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="stage" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Line type="monotone" dataKey="value" stroke={TEAM_COLOR} strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              ) : (
                <AreaChart data={pipelineData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="stage" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Area type="monotone" dataKey="value" stroke={TEAM_COLOR} fill={TEAM_COLOR} fillOpacity={0.2} strokeWidth={2} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Revenue Trend */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Monthly Revenue vs Target</CardTitle>
              <ChartControls
                chartType={revenueChartType}
                onChartTypeChange={setRevenueChartType}
                timeRange={revenueTimeRange}
                onTimeRangeChange={setRevenueTimeRange}
              />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer key={`revenue-${revenueChartType}`} width="100%" height={300}>
              {revenueChartType === 'line' ? (
                <LineChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Line type="monotone" dataKey="revenue" stroke={TEAM_COLOR} strokeWidth={2} dot={{ r: 3 }} name="Revenue" />
                  <Line type="monotone" dataKey="target" stroke="#94A3B8" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Target" />
                </LineChart>
              ) : revenueChartType === 'area' ? (
                <AreaChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Area type="monotone" dataKey="revenue" stroke={TEAM_COLOR} fill={TEAM_COLOR} fillOpacity={0.2} strokeWidth={2} name="Revenue" />
                  <Area type="monotone" dataKey="target" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.1} strokeWidth={2} strokeDasharray="5 5" name="Target" />
                </AreaChart>
              ) : (
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Bar dataKey="revenue" fill={TEAM_COLOR} name="Revenue" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" fill="#94A3B8" name="Target" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Deals */}
      <Card>
        <CardHeader>
          <CardTitle>Top Deals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topDeals.map((deal) => (
              <div key={deal.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold"
                      style={{ backgroundColor: TEAM_COLOR }}
                    >
                      {deal.clientName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{deal.name}</h4>
                      <p className="text-sm text-gray-600">{deal.assigneeName}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge 
                    variant="outline"
                    style={{ 
                      backgroundColor: TEAM_COLOR + '20',
                      borderColor: TEAM_COLOR,
                      color: TEAM_COLOR
                    }}
                  >
                    {deal.stage}
                  </Badge>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{fc(deal.value)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Goals Widget */}
      <TeamGoalsWidget 
        teamId="sales"
        teamName="Sales"
        teamColor={TEAM_COLOR}
        currentMetrics={{
          performance: 128,
          satisfaction: 85,
          productivity: 78
        }}
        milestones={mockMilestones}
      />
    </div>
  );
}