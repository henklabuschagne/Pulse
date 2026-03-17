import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Users, DollarSign, TrendingUp, Award } from 'lucide-react';
import { Progress } from '@/app/components/ui/progress';
import { useAppStore } from '@/app/hooks/useAppStore';
import { TeamGoalsWidget } from '@/app/components/teams/TeamGoalsWidget';
import { useMemo } from 'react';
import { ChartControls, getTimeRangeMonths, seededRandom, type ChartType, type TimeRange } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

export function ClientDashboard() {
  const { clients, reads } = useAppStore('clients', 'teams');
  const TEAM_COLOR = reads.getTeamColor('client-management');
  const [acquisitionChartType, setAcquisitionChartType, acquisitionTimeRange, setAcquisitionTimeRange] =
    useChartPreferences('client-acquisition', { chartType: 'line' as ChartType, timeRange: '6M' as TimeRange });

  const mockMilestones = [
    {
      id: 'M-CLIENT-1',
      title: 'Client Satisfaction Rate',
      targetValue: 95,
      metric: 'satisfaction' as const,
      targetDate: new Date('2026-06-30'),
      teamId: 'client-management',
      color: '#8B5CF6',
      status: 'active' as const
    },
  ];

  // Compute metrics from store data
  const activeClients = clients.filter(c => c.status === 'Active').length;
  const totalValue = clients.filter(c => c.status === 'Active').reduce((sum, c) => sum + c.value, 0);
  const activeWithSatisfaction = clients.filter(c => c.status === 'Active' && c.satisfaction > 0);
  const avgSatisfaction = activeWithSatisfaction.length > 0
    ? Math.round(activeWithSatisfaction.reduce((sum, c) => sum + c.satisfaction, 0) / activeWithSatisfaction.length)
    : 0;
  const prospectClients = clients.filter(c => c.status === 'Prospect').length;

  const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];

  // Industry distribution from store data
  const industryMap = clients.reduce((acc, c) => {
    acc[c.industry] = (acc[c.industry] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const industryData = Object.entries(industryMap).map(([industry, count]) => ({
    industry,
    count,
    percentage: Math.round((count / clients.length) * 100),
  }));

  const clientValue = clients
    .filter(c => c.status === 'Active')
    .map(c => ({ name: c.name.substring(0, 15), value: c.value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  const satisfactionData = clients
    .filter(c => c.satisfaction > 0)
    .map(c => ({ name: c.name.substring(0, 15), satisfaction: c.satisfaction, target: 90 }))
    .slice(0, 10);

  const timeSeriesData = useMemo(() => {
    const months = getTimeRangeMonths(acquisitionTimeRange);
    const rand = seededRandom(123);
    return months.map(month => ({
      date: month,
      clients: Math.floor(rand() * 5) + 1,
    }));
  }, [acquisitionTimeRange]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      Active: 'bg-brand-success-light text-brand-success',
      Inactive: 'bg-gray-100 text-gray-800',
      Prospect: 'bg-brand-primary-light text-brand-primary',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(dateString));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Client Management Dashboard</h1>
        <p className="text-muted-foreground">OnePage CRM client insights and relationship tracking</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-primary-light rounded-lg">
                <Users className="w-6 h-6 text-brand-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Clients</p>
                <p className="text-2xl">{activeClients}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-success-light rounded-lg">
                <DollarSign className="w-6 h-6 text-brand-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl">{formatCurrency(totalValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-secondary-light rounded-lg">
                <Award className="w-6 h-6 text-brand-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Satisfaction</p>
                <p className="text-2xl">{avgSatisfaction}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Prospects</p>
                <p className="text-2xl">{prospectClients}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Client Acquisition</CardTitle>
              <ChartControls
                chartType={acquisitionChartType}
                onChartTypeChange={setAcquisitionChartType}
                timeRange={acquisitionTimeRange}
                onTimeRangeChange={setAcquisitionTimeRange}
              />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer key={`acq-${acquisitionChartType}`} width="100%" height={300}>
              {acquisitionChartType === 'line' ? (
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Line type="monotone" dataKey="clients" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="New Clients" />
                </LineChart>
              ) : acquisitionChartType === 'area' ? (
                <AreaChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Area type="monotone" dataKey="clients" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} name="New Clients" />
                </AreaChart>
              ) : (
                <BarChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Bar dataKey="clients" fill="#3b82f6" name="New Clients" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Industry Distribution</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            {industryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={industryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ industry, percentage }) => `${industry} ${percentage}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {industryData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No industry data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Client Value (Top 10)</CardTitle>
          </CardHeader>
          <CardContent>
            {clientValue.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={clientValue} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No client value data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Client Satisfaction (Top 10)</CardTitle>
          </CardHeader>
          <CardContent>
            {satisfactionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={satisfactionData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="satisfaction" fill="#8b5cf6" name="Satisfaction %" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No satisfaction data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Client Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>Client Details</CardTitle>
        </CardHeader>
        <CardContent>
          {clients.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Satisfaction</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{client.name}</p>
                        <p className="text-xs text-muted-foreground">{client.clientId}</p>
                      </div>
                    </TableCell>
                    <TableCell>{client.industry}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(client.status)}`}>
                        {client.status}
                      </span>
                    </TableCell>
                    <TableCell>{client.value > 0 ? formatCurrency(client.value) : '-'}</TableCell>
                    <TableCell>
                      {client.satisfaction > 0 ? (
                        <div className="space-y-1">
                          <Progress value={client.satisfaction} className="h-2" />
                          <p className="text-xs text-muted-foreground">{client.satisfaction}%</p>
                        </div>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>{formatDate(client.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No clients found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Team Goals Widget */}
      <TeamGoalsWidget 
        teamId="client-management"
        teamName="Client Management"
        teamColor={TEAM_COLOR}
        currentMetrics={{
          performance: 82,
          satisfaction: avgSatisfaction,
          productivity: 87
        }}
        milestones={mockMilestones}
      />
    </div>
  );
}