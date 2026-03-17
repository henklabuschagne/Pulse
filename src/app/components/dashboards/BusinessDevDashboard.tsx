import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Rocket, Handshake, Target, TrendingUp, Building2, Globe } from 'lucide-react';
import { Badge } from '@/app/components/ui/badge';
import { TeamGoalsWidget } from '@/app/components/teams/TeamGoalsWidget';
import { useAppStore } from '@/app/hooks/useAppStore';
import { useMemo } from 'react';
import { ChartControls, getTimeRangeMonths, seededRandom, type ChartType, type TimeRange } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

export function BusinessDevDashboard() {
  const { businessDevOpportunities, businessDevMetrics, reads } = useAppStore('businessDev', 'businessDevMetrics', 'teams', 'preferences');
  const fc = reads.formatCurrency;
  const TEAM_COLOR = reads.getTeamColor('business-dev');
  const [partnerChartType, setPartnerChartType, partnerTimeRange, setPartnerTimeRange] =
    useChartPreferences('businessdev-partners', { chartType: 'line' as ChartType, timeRange: '6M' as TimeRange });
  const [revenueChartType, setRevenueChartType] =
    useChartPreferences('businessdev-revenue', { chartType: 'bar' as ChartType });

  const mockMilestones = [
    {
      id: 'M-BIZDEV-1',
      title: 'Partnership Expansion',
      targetValue: 30,
      metric: 'performance' as const,
      targetDate: new Date('2026-06-30'),
      teamId: 'business-dev',
      color: '#14B8A6',
      status: 'active' as const
    },
  ];

  const partnershipData = useMemo(() => {
    const months = getTimeRangeMonths(partnerTimeRange);
    const rand = seededRandom(33);
    let active = 10;
    return months.map(month => {
      const newP = Math.floor(rand() * 5) + 1;
      active += newP;
      return { month, active, new: newP };
    });
  }, [partnerTimeRange]);

  const revenueImpact = [
    { quarter: 'Q1', revenue: 125000 },
    { quarter: 'Q2', revenue: 168000 },
    { quarter: 'Q3', revenue: 215000 },
    { quarter: 'Q4', revenue: 287000 },
  ];

  // Active opportunities from store
  const activeOpps = businessDevOpportunities
    .filter(o => o.status !== 'Declined')
    .sort((a, b) => b.potentialValue - a.potentialValue)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div 
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: TEAM_COLOR + '20' }}
        >
          <Rocket className="h-6 w-6" style={{ color: TEAM_COLOR }} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Business Development Dashboard</h1>
          <p className="text-gray-600">Partnerships, alliances, and growth opportunities</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Partnerships</CardTitle>
            <Handshake className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{businessDevMetrics.partnerships}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-success">+{businessDevMetrics.newPartnerships}</span> this quarter
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Partner Revenue</CardTitle>
            <TrendingUp className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fc(businessDevMetrics.revenueFromPartners, { compact: true })}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-success">↑ {businessDevMetrics.revenueChange}%</span> from last year
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Opportunities</CardTitle>
            <Target className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{businessDevMetrics.activeOpportunities}</div>
            <p className="text-xs text-muted-foreground">
              In active pipeline
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Globe className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{businessDevMetrics.successRate}%</div>
            <p className="text-xs text-muted-foreground">
              Avg deal time: {businessDevMetrics.avgDealTime} days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Partnership Growth */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Partnership Growth</CardTitle>
              <ChartControls
                chartType={partnerChartType}
                onChartTypeChange={setPartnerChartType}
                timeRange={partnerTimeRange}
                onTimeRangeChange={setPartnerTimeRange}
              />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer key={`partner-${partnerChartType}`} width="100%" height={300}>
              {partnerChartType === 'line' ? (
                <LineChart data={partnershipData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Line type="monotone" dataKey="active" stroke={TEAM_COLOR} strokeWidth={2} dot={{ r: 3 }} name="Active Partnerships" />
                  <Line type="monotone" dataKey="new" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} name="New This Month" />
                </LineChart>
              ) : partnerChartType === 'area' ? (
                <AreaChart data={partnershipData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Area type="monotone" dataKey="active" stroke={TEAM_COLOR} fill={TEAM_COLOR} fillOpacity={0.2} strokeWidth={2} name="Active Partnerships" />
                  <Area type="monotone" dataKey="new" stroke="#10B981" fill="#10B981" fillOpacity={0.2} strokeWidth={2} name="New This Month" />
                </AreaChart>
              ) : (
                <BarChart data={partnershipData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Bar dataKey="active" fill={TEAM_COLOR} name="Active Partnerships" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="new" fill="#10B981" name="New This Month" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue Impact */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Quarterly Partner Revenue</CardTitle>
              <ChartControls
                chartType={revenueChartType}
                onChartTypeChange={setRevenueChartType}
              />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer key={`bizrev-${revenueChartType}`} width="100%" height={300}>
              {revenueChartType === 'bar' ? (
                <BarChart data={revenueImpact}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="quarter" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Bar dataKey="revenue" fill={TEAM_COLOR} radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : revenueChartType === 'line' ? (
                <LineChart data={revenueImpact}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="quarter" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Line type="monotone" dataKey="revenue" stroke={TEAM_COLOR} strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              ) : (
                <AreaChart data={revenueImpact}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="quarter" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => fc(value as number)} />
                  <Area type="monotone" dataKey="revenue" stroke={TEAM_COLOR} fill={TEAM_COLOR} fillOpacity={0.2} strokeWidth={2} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Active Partnerships */}
      <Card>
        <CardHeader>
          <CardTitle>Key Opportunities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeOpps.map((opp) => (
              <div key={opp.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: TEAM_COLOR + '20' }}
                    >
                      <Building2 className="h-4 w-4" style={{ color: TEAM_COLOR }} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{opp.name}</h4>
                      <p className="text-sm text-gray-600">{opp.partnerName} - {opp.type}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge 
                    variant="outline"
                    style={{ 
                      backgroundColor: opp.status === 'Closed' ? '#10B981' + '20' : TEAM_COLOR + '20',
                      borderColor: opp.status === 'Closed' ? '#10B981' : TEAM_COLOR,
                      color: opp.status === 'Closed' ? '#10B981' : TEAM_COLOR
                    }}
                  >
                    {opp.status}
                  </Badge>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{fc(opp.potentialValue)}</p>
                    <p className="text-xs text-gray-600">{opp.probability}% probability</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Goals Widget */}
      <TeamGoalsWidget 
        teamId="business-dev"
        teamName="Business Development"
        teamColor={TEAM_COLOR}
        currentMetrics={{
          performance: 80,
          satisfaction: 88,
          productivity: 75
        }}
        milestones={mockMilestones}
      />
    </div>
  );
}