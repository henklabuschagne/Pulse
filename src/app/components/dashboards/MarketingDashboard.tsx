import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Megaphone, Users, MousePointer, TrendingUp } from 'lucide-react';
import { Badge } from '@/app/components/ui/badge';
import { TeamGoalsWidget } from '@/app/components/teams/TeamGoalsWidget';
import { useAppStore } from '@/app/hooks/useAppStore';
import { useMemo } from 'react';
import { ChartControls, getTimeRangeMonths, seededRandom, type ChartType, type TimeRange } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

export function MarketingDashboard() {
  const { marketingCampaigns, marketingMetrics, reads } = useAppStore('marketing', 'marketingMetrics', 'teams');
  const TEAM_COLOR = reads.getTeamColor('marketing');
  const [leadChartType, setLeadChartType, leadTimeRange, setLeadTimeRange] =
    useChartPreferences('marketing-leads', { chartType: 'area' as ChartType, timeRange: '6M' as TimeRange });

  const mockMilestones = [
    {
      id: 'M-MARKETING-1',
      title: 'Lead Generation Goal',
      targetValue: 500,
      metric: 'performance' as const,
      targetDate: new Date('2026-02-28'),
      teamId: 'marketing',
      color: '#06B6D4',
      status: 'active' as const
    },
  ];

  const campaignData = useMemo(() => {
    const months = getTimeRangeMonths(leadTimeRange);
    const rand = seededRandom(55);
    return months.map(month => ({
      month,
      leads: Math.floor(rand() * 300) + 200,
      conversions: Math.floor(rand() * 70) + 40,
    }));
  }, [leadTimeRange]);

  // Compute channel distribution from campaigns
  const typeMap = marketingCampaigns.reduce((acc, c) => {
    acc[c.type] = (acc[c.type] || 0) + c.conversions;
    return acc;
  }, {} as Record<string, number>);
  const channelData = Object.entries(typeMap).map(([name, value]) => ({ name, value }));

  const COLORS = ['#EC4899', '#06B6D4', '#8B5CF6', '#F59E0B', '#10B981', '#EF4444'];

  // Active campaigns from store
  const activeCampaignsList = marketingCampaigns
    .filter(c => c.status === 'Active' || c.status === 'Draft')
    .map(c => ({
      id: c.id,
      name: c.name,
      leads: c.conversions,
      clicks: c.clicks,
      status: c.status,
    }));

  const totalClicks = marketingCampaigns.reduce((sum, c) => sum + c.clicks, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div 
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: TEAM_COLOR + '20' }}
        >
          <Megaphone className="h-6 w-6" style={{ color: TEAM_COLOR }} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Marketing Dashboard</h1>
          <p className="text-gray-600">Campaigns, leads, and channel performance</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketingMetrics.totalLeads.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-success">↑ {marketingMetrics.leadsChange}%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketingMetrics.conversionRate}%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-success">↑ {marketingMetrics.conversionChange}%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Megaphone className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketingMetrics.activeCampaigns}</div>
            <p className="text-xs text-muted-foreground">
              {marketingCampaigns.filter(c => c.status === 'Draft').length} scheduled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <MousePointer className="h-4 w-4" style={{ color: TEAM_COLOR }} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalClicks / 1000).toFixed(1)}K</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-success">↑ {marketingMetrics.trafficChange}%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Lead Generation Trend */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Lead Generation & Conversions</CardTitle>
              <ChartControls
                chartType={leadChartType}
                onChartTypeChange={setLeadChartType}
                timeRange={leadTimeRange}
                onTimeRangeChange={setLeadTimeRange}
              />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer key={`lead-${leadChartType}`} width="100%" height={300}>
              {leadChartType === 'area' ? (
                <AreaChart data={campaignData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Area type="monotone" dataKey="leads" stroke={TEAM_COLOR} fill={TEAM_COLOR} fillOpacity={0.2} strokeWidth={2} name="Leads" />
                  <Area type="monotone" dataKey="conversions" stroke="#10B981" fill="#10B981" fillOpacity={0.2} strokeWidth={2} name="Conversions" />
                </AreaChart>
              ) : leadChartType === 'line' ? (
                <LineChart data={campaignData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Line type="monotone" dataKey="leads" stroke={TEAM_COLOR} strokeWidth={2} dot={{ r: 3 }} name="Leads" />
                  <Line type="monotone" dataKey="conversions" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} name="Conversions" />
                </LineChart>
              ) : (
                <BarChart data={campaignData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Bar dataKey="leads" fill={TEAM_COLOR} name="Leads" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="conversions" fill="#10B981" name="Conversions" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Channel Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Lead Source Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={channelData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {channelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Active Campaigns */}
      <Card>
        <CardHeader>
          <CardTitle>Active Campaigns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeCampaignsList.map((campaign) => (
              <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: TEAM_COLOR + '20' }}
                    >
                      <Megaphone className="h-4 w-4" style={{ color: TEAM_COLOR }} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{campaign.name}</h4>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-gray-600">
                          <Users className="h-3 w-3 inline mr-1" />
                          {campaign.leads} leads
                        </span>
                        <span className="text-sm text-gray-600">
                          <MousePointer className="h-3 w-3 inline mr-1" />
                          {campaign.clicks.toLocaleString()} clicks
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <Badge 
                  variant="outline"
                  style={{ 
                    backgroundColor: campaign.status === 'Active' ? '#10B981' + '20' : TEAM_COLOR + '20',
                    borderColor: campaign.status === 'Active' ? '#10B981' : TEAM_COLOR,
                    color: campaign.status === 'Active' ? '#10B981' : TEAM_COLOR
                  }}
                >
                  {campaign.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Goals Widget */}
      <TeamGoalsWidget 
        teamId="marketing"
        teamName="Marketing"
        teamColor={TEAM_COLOR}
        currentMetrics={{
          performance: 73,
          satisfaction: 73,
          productivity: 70
        }}
        milestones={mockMilestones}
      />
    </div>
  );
}