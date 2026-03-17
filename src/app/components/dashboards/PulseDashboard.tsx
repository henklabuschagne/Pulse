import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Headphones, Briefcase, Users, Code, TrendingUp, DollarSign, Target, Award, CheckCircle, Clock, AlertCircle, Lightbulb, ArrowRight, Bug, Sparkles, BarChart3, LineChart as LineChartIcon, AreaChart as AreaChartIcon, Grid3x3 } from 'lucide-react';
import { Badge } from '@/app/components/ui/badge';
import { TeamBadge } from '@/app/components/ui/TeamBadge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { useAppStore } from '@/app/hooks/useAppStore';
import { useChartPreferences, type ExtendedChartType } from '@/app/hooks/useChartPreferences';

export function PulseDashboard() {
  const {
    supportTickets, projects, clients, builds, salesDeals, salesMetrics,
    marketingCampaigns, marketingMetrics, businessDevOpportunities, businessDevMetrics,
    tasks, qualityScores, teams, reads,
  } = useAppStore('support', 'projects', 'clients', 'builds', 'sales', 'salesMetrics', 'marketing', 'marketingMetrics', 'businessDev', 'businessDevMetrics', 'tasks', 'quality', 'teams', 'preferences');
  const fc = reads.formatCurrency;

  const [chartType, setChartType] = useChartPreferences<ExtendedChartType>('pulse-main', { chartType: 'line' as ExtendedChartType });

  // Compute overview metrics from store data
  const openTickets = supportTickets.filter(t => t.status === 'Open').length;
  const activeProjects = projects.filter(p => p.status === 'InProgress').length;
  const activeClients = clients.filter(c => c.status === 'Active').length;

  const metrics = [
    { 
      title: 'Open Tickets', 
      value: openTickets, 
      change: -8, 
      icon: Headphones, 
      color: 'text-brand-primary', 
      bgColor: 'bg-brand-primary-light' 
    },
    { 
      title: 'Active Projects', 
      value: activeProjects, 
      change: 5, 
      icon: Briefcase, 
      color: 'text-brand-success', 
      bgColor: 'bg-brand-success-light' 
    },
    { 
      title: 'Active Clients', 
      value: activeClients, 
      change: 3, 
      icon: Users, 
      color: 'text-brand-secondary', 
      bgColor: 'bg-brand-secondary-light' 
    },
    { 
      title: 'New Features', 
      value: 24, 
      change: 12, 
      icon: Sparkles, 
      color: 'text-brand-warning', 
      bgColor: 'bg-brand-warning-light' 
    },
    { 
      title: 'Active Bugs', 
      value: 7, 
      change: -15, 
      icon: Bug, 
      color: 'text-brand-error', 
      bgColor: 'bg-brand-error-light',
      invertChange: true
    },
  ];

  // Format activity trends for chart - Monthly view for Financial Year (Feb-Jan)
  // Generate mock monthly data for all teams
  const fyMonths = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
  const currentFY = 2026; // FY2025-26
  const previousFY = 2025; // FY2024-25
  
  const monthlyActivityData = fyMonths.map((month, index) => {
    // Generate realistic monthly activity for each team
    const baseActivity = {
      support: Math.floor(Math.random() * 30) + 45, // 45-75 tickets/month
      implementation: Math.floor(Math.random() * 8) + 12, // 12-20 projects/month
      client: Math.floor(Math.random() * 25) + 35, // 35-60 interactions/month
      product: Math.floor(Math.random() * 15) + 20, // 20-35 builds/month
      quality: Math.floor(Math.random() * 40) + 50, // 50-90 tests/month
      sales: Math.floor(Math.random() * 12) + 8, // 8-20 deals/month
      marketing: Math.floor(Math.random() * 20) + 30, // 30-50 campaigns/month
      bizDev: Math.floor(Math.random() * 10) + 5, // 5-15 partnerships/month
    };

    return {
      month,
      support: baseActivity.support,
      implementation: baseActivity.implementation,
      client: baseActivity.client,
      product: baseActivity.product,
      quality: baseActivity.quality,
      sales: baseActivity.sales,
      marketing: baseActivity.marketing,
      bizDev: baseActivity.bizDev,
    };
  });

  // Calculate year-over-year comparison
  const currentYearTotal = monthlyActivityData.reduce((sum, month) => 
    sum + month.support + month.implementation + month.client + month.product + 
    month.quality + month.sales + month.marketing + month.bizDev, 0
  );
  const previousYearTotal = Math.floor(currentYearTotal * 0.87); // 13% growth
  const yoyGrowth = Math.round(((currentYearTotal - previousYearTotal) / previousYearTotal) * 100);

  // Team total activities for the year
  const teamTotals = teams.map((team, index) => {
    const teamKey = ['support', 'implementation', 'client', 'product', 'quality', 'sales', 'marketing', 'bizDev'][index];
    const teamMetric = ['Tickets', 'Projects', 'Interactions', 'Builds', 'Tests', 'Deals', 'Campaigns', 'Partnerships'][index];
    const total = monthlyActivityData.reduce((sum, month) => sum + (month[teamKey as keyof typeof month] as number), 0);
    const prevYearTotal = Math.floor(total * (0.85 + Math.random() * 0.3)); // Random growth between -15% to +15%
    const growth = Math.round(((total - prevYearTotal) / prevYearTotal) * 100);
    
    return {
      team,
      total,
      growth,
      metric: teamMetric,
    };
  });

  // Prepare department health data for pie chart
  const healthColors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

  const getHealthColor = (health: string) => {
    const healthLower = health?.toLowerCase();
    if (healthLower === 'excellent' || healthLower === 'good') return 'text-brand-success';
    if (healthLower === 'fair' || healthLower === 'average') return 'text-brand-warning';
    if (healthLower === 'poor' || healthLower === 'critical') return 'text-brand-error';
    return 'text-muted-foreground';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Business Pulse Dashboard</h1>
        <p className="text-muted-foreground">Real-time overview of all department activities and metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {metrics.map((metric) => (
          <Card key={metric.title}>
            <CardContent className="p-6">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div className={`p-3 ${metric.bgColor} rounded-lg`}>
                    <metric.icon className={`w-6 h-6 ${metric.color}`} />
                  </div>
                  <div className={`flex items-center gap-1 text-sm ${(metric.invertChange ? metric.change <= 0 : metric.change >= 0) ? 'text-brand-success' : 'text-brand-error'}`}>
                    {(metric.invertChange ? metric.change <= 0 : metric.change >= 0) ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4" />
                    )}
                    <span>{Math.abs(metric.change)}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{metric.title}</p>
                  <p className="text-2xl font-bold mt-1">{metric.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* New Team Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-brand-primary" />
              Sales Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Active Deals</span>
                <span className="text-2xl font-bold text-brand-primary">24</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Closed This Month</span>
                <span className="text-lg font-semibold text-brand-success">8</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Win Rate</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold">67%</span>
                  <Badge className="bg-brand-success-light text-brand-success border-0">+5%</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5 text-brand-secondary" />
              Marketing Reach
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Active Campaigns</span>
                <span className="text-2xl font-bold text-brand-secondary">12</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Lead Generation</span>
                <span className="text-lg font-semibold text-brand-primary">1,248</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Engagement Rate</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold">42%</span>
                  <Badge className="bg-brand-success-light text-brand-success border-0">+8%</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5 text-brand-warning" />
              Business Development
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Partnerships</span>
                <span className="text-2xl font-bold text-brand-warning">16</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">New Opportunities</span>
                <span className="text-lg font-semibold text-brand-secondary">31</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Pipeline Value</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold">{fc(2400000, { compact: true })}</span>
                  <Badge className="bg-brand-success-light text-brand-success border-0">+12%</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Trends */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 flex-wrap">
                Team Activity Trends - FY2025-26
                <Badge className="bg-brand-primary-light text-brand-primary border-0">Financial Year</Badge>
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Monthly activities across all teams (Feb 2025 - Jan 2026)</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge className={`${yoyGrowth >= 0 ? 'bg-brand-success-light text-brand-success' : 'bg-brand-error-light text-brand-error'} border-0 text-sm px-3 py-1 whitespace-nowrap`}>
                {yoyGrowth >= 0 ? '+' : ''}{yoyGrowth}% vs FY24-25
              </Badge>
              <Select value={chartType} onValueChange={(value: any) => setChartType(value)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Chart Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="area">
                    <div className="flex items-center gap-2">
                      <AreaChartIcon className="h-4 w-4" />
                      <span>Stacked Area</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="line">
                    <div className="flex items-center gap-2">
                      <LineChartIcon className="h-4 w-4" />
                      <span>Line Chart</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="stacked-bar">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      <span>Stacked Bar</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="grouped-bar">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      <span>Grouped Bar</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="heatmap">
                    <div className="flex items-center gap-2">
                      <Grid3x3 className="h-4 w-4" />
                      <span>Heat Map</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Stacked Area Chart */}
          {chartType === 'area' && (
            <ResponsiveContainer key="pulse-area" width="100%" height={400}>
              <AreaChart data={monthlyActivityData}>
                <defs>
                  <linearGradient id="colorSupport" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorImplementation" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorClient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorProduct" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorQuality" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC4899" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#EC4899" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorMarketing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorBizDev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis 
                  tick={{ fontSize: 12 }} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  label={{ value: 'Monthly Activities', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Area type="monotone" dataKey="support" stroke="#3B82F6" fillOpacity={1} fill="url(#colorSupport)" name="Support" />
                <Area type="monotone" dataKey="implementation" stroke="#10B981" fillOpacity={1} fill="url(#colorImplementation)" name="Implementation" />
                <Area type="monotone" dataKey="client" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorClient)" name="Client Mgmt" />
                <Area type="monotone" dataKey="product" stroke="#F59E0B" fillOpacity={1} fill="url(#colorProduct)" name="Product" />
                <Area type="monotone" dataKey="quality" stroke="#EF4444" fillOpacity={1} fill="url(#colorQuality)" name="Quality" />
                <Area type="monotone" dataKey="sales" stroke="#EC4899" fillOpacity={1} fill="url(#colorSales)" name="Sales" />
                <Area type="monotone" dataKey="marketing" stroke="#06B6D4" fillOpacity={1} fill="url(#colorMarketing)" name="Marketing" />
                <Area type="monotone" dataKey="bizDev" stroke="#14B8A6" fillOpacity={1} fill="url(#colorBizDev)" name="Biz Dev" />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {/* Line Chart */}
          {chartType === 'line' && (
            <ResponsiveContainer key="pulse-line" width="100%" height={400}>
              <LineChart data={monthlyActivityData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis 
                  tick={{ fontSize: 12 }} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  label={{ value: 'Monthly Activities', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Line type="monotone" dataKey="support" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} name="Support" />
                <Line type="monotone" dataKey="implementation" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} name="Implementation" />
                <Line type="monotone" dataKey="client" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} name="Client Mgmt" />
                <Line type="monotone" dataKey="product" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} name="Product" />
                <Line type="monotone" dataKey="quality" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} name="Quality" />
                <Line type="monotone" dataKey="sales" stroke="#EC4899" strokeWidth={2} dot={{ r: 3 }} name="Sales" />
                <Line type="monotone" dataKey="marketing" stroke="#06B6D4" strokeWidth={2} dot={{ r: 3 }} name="Marketing" />
                <Line type="monotone" dataKey="bizDev" stroke="#14B8A6" strokeWidth={2} dot={{ r: 3 }} name="Biz Dev" />
              </LineChart>
            </ResponsiveContainer>
          )}

          {/* Stacked Bar Chart */}
          {chartType === 'stacked-bar' && (
            <ResponsiveContainer key="pulse-stacked" width="100%" height={400}>
              <BarChart data={monthlyActivityData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis 
                  tick={{ fontSize: 12 }} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  label={{ value: 'Monthly Activities', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Bar dataKey="support" stackId="a" fill="#3B82F6" name="Support" />
                <Bar dataKey="implementation" stackId="a" fill="#10B981" name="Implementation" />
                <Bar dataKey="client" stackId="a" fill="#8B5CF6" name="Client Mgmt" />
                <Bar dataKey="product" stackId="a" fill="#F59E0B" name="Product" />
                <Bar dataKey="quality" stackId="a" fill="#EF4444" name="Quality" />
                <Bar dataKey="sales" stackId="a" fill="#EC4899" name="Sales" />
                <Bar dataKey="marketing" stackId="a" fill="#06B6D4" name="Marketing" />
                <Bar dataKey="bizDev" stackId="a" fill="#14B8A6" name="Biz Dev" />
              </BarChart>
            </ResponsiveContainer>
          )}

          {/* Grouped Bar Chart */}
          {chartType === 'grouped-bar' && (
            <ResponsiveContainer key="pulse-grouped" width="100%" height={400}>
              <BarChart data={monthlyActivityData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis 
                  tick={{ fontSize: 12 }} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  label={{ value: 'Monthly Activities', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Bar dataKey="support" fill="#3B82F6" name="Support" />
                <Bar dataKey="implementation" fill="#10B981" name="Implementation" />
                <Bar dataKey="client" fill="#8B5CF6" name="Client Mgmt" />
                <Bar dataKey="product" fill="#F59E0B" name="Product" />
                <Bar dataKey="quality" fill="#EF4444" name="Quality" />
                <Bar dataKey="sales" fill="#EC4899" name="Sales" />
                <Bar dataKey="marketing" fill="#06B6D4" name="Marketing" />
                <Bar dataKey="bizDev" fill="#14B8A6" name="Biz Dev" />
              </BarChart>
            </ResponsiveContainer>
          )}

          {/* Heat Map */}
          {chartType === 'heatmap' && (
            <div className="space-y-2">
              {teams.map((team, teamIndex) => {
                const teamKey = ['support', 'implementation', 'client', 'product', 'quality', 'sales', 'marketing', 'bizDev'][teamIndex];
                const maxValue = Math.max(...monthlyActivityData.map(m => m[teamKey as keyof typeof m] as number));
                
                return (
                  <div key={team.id} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="w-32 flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: team.color }}></div>
                        <span className="text-xs font-medium text-foreground/80">{team.name}</span>
                      </div>
                      <div className="flex-1 flex gap-1">
                        {monthlyActivityData.map((month, monthIndex) => {
                          const value = month[teamKey as keyof typeof month] as number;
                          const intensity = value / maxValue;
                          const backgroundColor = team.color;
                          
                          return (
                            <div
                              key={monthIndex}
                              className="flex-1 h-10 rounded flex items-center justify-center text-xs font-medium relative group cursor-pointer transition-transform hover:scale-105"
                              style={{ 
                                backgroundColor: backgroundColor,
                                opacity: 0.3 + (intensity * 0.7)
                              }}
                            >
                              <span className="text-white drop-shadow-md">{value}</span>
                              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-brand-main text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                                {month.month}: {value}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                <div className="w-32"></div>
                <div className="flex-1 flex gap-1">
                  {fyMonths.map((month, index) => (
                    <div key={index} className="flex-1 text-center text-xs font-medium text-muted-foreground">
                      {month}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {/* Team Performance Summary */}
          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-foreground/80">Annual Team Summary</h4>
              <p className="text-xs text-muted-foreground">Total activities for FY2025-26 vs FY2024-25</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {teamTotals.map((item) => (
                <div key={item.team.id} className="flex items-center gap-2 p-3 bg-muted rounded-lg hover:bg-accent transition-colors">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.team.color }}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground truncate">{item.team.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.metric}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-bold" title={`Total ${item.metric.toLowerCase()}: ${item.total}`}>{item.total}</p>
                      <Badge 
                        className={`${item.growth >= 0 ? 'bg-brand-success-light text-brand-success' : 'bg-brand-error-light text-brand-error'} border-0 text-xs px-1.5 py-0`}
                        title={`Year-over-year growth compared to FY2024-25`}
                      >
                        {item.growth >= 0 ? '+' : ''}{item.growth}%
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Outstanding Tasks & Key Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Outstanding Tasks & Actions by Team */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-brand-warning" />
              Outstanding Tasks & Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {teams.map((team) => {
                // Mock outstanding tasks count per team
                const outstandingCount = Math.floor(Math.random() * 12) + 2;
                const urgentCount = Math.floor(Math.random() * 3);
                
                return (
                  <div key={team.id} className="flex items-center justify-between p-3 bg-muted rounded-lg border-l-3" style={{ borderLeftColor: team.color }}>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: team.color }}></div>
                      <div>
                        <p className="text-sm font-medium">{team.name}</p>
                        {urgentCount > 0 && (
                          <p className="text-xs text-brand-error flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {urgentCount} urgent
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="font-semibold">
                      {outstandingCount} tasks
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Key Highlights & Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-brand-success" />
              Key Highlights & Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-3 p-3 bg-brand-success-light rounded-lg border-l-3 border-brand-success">
                <CheckCircle className="h-5 w-5 text-brand-success flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-brand-success">Build Success Rate Up</p>
                  <p className="text-xs text-brand-success mt-1">Product team achieved 94% success rate, up 6% from last month</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-brand-primary-light rounded-lg border-l-3 border-brand-primary">
                <TrendingUp className="h-5 w-5 text-brand-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-brand-main">Client Satisfaction Peak</p>
                  <p className="text-xs text-brand-primary mt-1">Client Services reached 92% satisfaction score, highest in 6 months</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-brand-secondary-light rounded-lg border-l-3 border-brand-secondary">
                <Award className="h-5 w-5 text-brand-secondary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-brand-main">Sales Win Rate Improved</p>
                  <p className="text-xs text-brand-secondary mt-1">Sales team closed 8 deals this month with 67% win rate (+5%)</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-brand-warning-light rounded-lg border-l-3 border-brand-warning">
                <Briefcase className="h-5 w-5 text-brand-warning flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-brand-warning">Projects On Track</p>
                  <p className="text-xs text-brand-warning mt-1">Implementation team: 85% of active projects meeting deadlines</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-brand-primary-light rounded-lg border-l-3 border-brand-primary">
                <Target className="h-5 w-5 text-brand-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-brand-main">Marketing Engagement Strong</p>
                  <p className="text-xs text-brand-primary mt-1">1,248 qualified leads generated, 42% engagement rate (+8%)</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data-Driven Insights & Recommendations */}
      <Card className="bg-gradient-to-br from-muted to-brand-primary-light">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Lightbulb className="h-6 w-6 text-brand-warning" />
            Key Insights & Recommendations
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">Data-driven suggestions to improve team performance</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Support Team Insight */}
            <div className="p-4 bg-white rounded-lg border-l-4 border-brand-primary shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-primary-light flex items-center justify-center flex-shrink-0">
                  <Headphones className="h-4 w-4 text-brand-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-brand-main mb-1">Support Team</h4>
                  <p className="text-sm text-foreground/80 mb-2">Ticket response time averaging 4.2 hours (target: 3h)</p>
                  <div className="flex items-start gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-brand-warning flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Recommendation:</strong> Implement ticket auto-routing to reduce initial response time by 30%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Implementation Team Insight */}
            <div className="p-4 bg-white rounded-lg border-l-4 border-brand-success shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-success-light flex items-center justify-center flex-shrink-0">
                  <Briefcase className="h-4 w-4 text-brand-success" />
                </div>
                <div>
                  <h4 className="font-semibold text-brand-success mb-1">Implementation</h4>
                  <p className="text-sm text-foreground/80 mb-2">15% of projects show early warning signs for delays</p>
                  <div className="flex items-start gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-brand-warning flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Recommendation:</strong> Schedule mid-sprint check-ins for at-risk projects to prevent delays</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Client Management Insight */}
            <div className="p-4 bg-white rounded-lg border-l-4 border-brand-secondary shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-secondary-light flex items-center justify-center flex-shrink-0">
                  <Users className="h-4 w-4 text-brand-secondary" />
                </div>
                <div>
                  <h4 className="font-semibold text-brand-main mb-1">Client Management</h4>
                  <p className="text-sm text-foreground/80 mb-2">Client check-in frequency decreased by 18% last month</p>
                  <div className="flex items-start gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-brand-warning flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Recommendation:</strong> Set automated monthly touchpoint reminders for top 20 accounts</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Product Team Insight */}
            <div className="p-4 bg-white rounded-lg border-l-4 border-brand-warning shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-warning-light flex items-center justify-center flex-shrink-0">
                  <Code className="h-4 w-4 text-brand-warning" />
                </div>
                <div>
                  <h4 className="font-semibold text-brand-warning mb-1">Product Team</h4>
                  <p className="text-sm text-foreground/80 mb-2">Build success rate excellent but deployment time increased 12%</p>
                  <div className="flex items-start gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-brand-warning flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Recommendation:</strong> Review CI/CD pipeline for bottlenecks; consider parallel testing</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quality Control Insight */}
            <div className="p-4 bg-white rounded-lg border-l-4 border-brand-error shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-error-light flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="h-4 w-4 text-brand-error" />
                </div>
                <div>
                  <h4 className="font-semibold text-brand-error mb-1">Quality Control</h4>
                  <p className="text-sm text-foreground/80 mb-2">Testing coverage at 78% (below 85% target)</p>
                  <div className="flex items-start gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-brand-warning flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Recommendation:</strong> Allocate 2 additional QA resources for Q2 to increase coverage</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sales Team Insight */}
            <div className="p-4 bg-white rounded-lg border-l-4 border-brand-secondary shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-secondary-light flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-4 w-4 text-brand-secondary" />
                </div>
                <div>
                  <h4 className="font-semibold text-brand-main mb-1">Sales</h4>
                  <p className="text-sm text-foreground/80 mb-2">Win rate strong but deal cycle averaging 47 days (industry avg: 35)</p>
                  <div className="flex items-start gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-brand-warning flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Recommendation:</strong> Introduce express evaluation track for qualified leads under {fc(50000, { compact: true, decimals: 0 })}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Marketing Team Insight */}
            <div className="p-4 bg-white rounded-lg border-l-4 border-brand-primary shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-primary-light flex items-center justify-center flex-shrink-0">
                  <Target className="h-4 w-4 text-brand-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-brand-main mb-1">Marketing</h4>
                  <p className="text-sm text-foreground/80 mb-2">High lead volume but conversion to MQL only 24%</p>
                  <div className="flex items-start gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-brand-warning flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Recommendation:</strong> Refine lead scoring criteria and add qualification questions to forms</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Business Development Insight */}
            <div className="p-4 bg-white rounded-lg border-l-4 border-brand-success shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-success-light flex items-center justify-center flex-shrink-0">
                  <Award className="h-4 w-4 text-brand-success" />
                </div>
                <div>
                  <h4 className="font-semibold text-brand-success mb-1">Business Development</h4>
                  <p className="text-sm text-foreground/80 mb-2">Strong pipeline but partner engagement drops after onboarding</p>
                  <div className="flex items-start gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-brand-warning flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Recommendation:</strong> Create 90-day nurture program with quarterly business reviews</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}