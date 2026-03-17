import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Badge } from '@/app/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { useAppStore } from '@/app/hooks/useAppStore';
import { TeamGoalsWidget } from '@/app/components/teams/TeamGoalsWidget';
import { useMemo } from 'react';
import { ChartControls, getTimeRangeMonths, seededRandom, type ChartType, type TimeRange } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

export function SupportDashboard() {
  const { supportTickets, reads } = useAppStore('support');
  const [volumeChartType, setVolumeChartType, volumeTimeRange, setVolumeTimeRange] =
    useChartPreferences('support-volume', { chartType: 'line' as ChartType, timeRange: '6M' as TimeRange });
  const [responseChartType, setResponseChartType, responseTimeRange, setResponseTimeRange] =
    useChartPreferences('support-response', { chartType: 'bar' as ChartType, timeRange: '6M' as TimeRange });

  const mockMilestones = [
    {
      id: 'M2',
      title: 'Support Excellence Goal',
      targetValue: 90,
      metric: 'satisfaction' as const,
      targetDate: new Date('2026-02-28'),
      teamId: 'support',
      color: '#10B981',
      status: 'active' as const
    },
    {
      id: 'M1',
      title: 'Q1 Performance Target',
      targetValue: 85,
      metric: 'performance' as const,
      targetDate: new Date('2026-03-31'),
      teamId: 'all',
      color: '#3B82F6',
      status: 'active' as const
    },
  ];

  // Compute metrics from store data
  const openTickets = supportTickets.filter(t => t.status === 'Open');
  const inProgressTickets = supportTickets.filter(t => t.status === 'InProgress');
  const resolvedTickets = supportTickets.filter(t => t.status === 'Resolved');
  const avgResponseTime = supportTickets.length > 0
    ? Math.round(supportTickets.filter(t => t.responseTime).reduce((sum, t) => sum + (t.responseTime || 0), 0) / supportTickets.filter(t => t.responseTime).length)
    : 0;

  const statusCount = {
    open: openTickets.length,
    inProgress: inProgressTickets.length,
    resolved: resolvedTickets.length,
  };

  const priorityStats = [
    { priority: 'Critical', count: supportTickets.filter(t => t.priority === 'Critical').length, color: 'bg-brand-error' },
    { priority: 'High', count: supportTickets.filter(t => t.priority === 'High').length, color: 'bg-brand-warning' },
    { priority: 'Medium', count: supportTickets.filter(t => t.priority === 'Medium').length, color: 'bg-brand-warning/70' },
    { priority: 'Low', count: supportTickets.filter(t => t.priority === 'Low').length, color: 'bg-brand-success' },
  ];

  // Generate time series from store data based on time range
  const timeSeriesData = useMemo(() => {
    const months = getTimeRangeMonths(volumeTimeRange);
    const rand = seededRandom(42);
    return months.map(month => ({
      date: month,
      tickets: Math.floor(rand() * 40) + 20,
      resolved: Math.floor(rand() * 35) + 15,
    }));
  }, [volumeTimeRange]);

  const responseTimeData = useMemo(() => {
    const months = getTimeRangeMonths(responseTimeRange);
    const rand = seededRandom(99);
    return months.map(month => ({
      day: month,
      avgResponse: Math.floor(rand() * 60) + 20,
      target: 60,
    }));
  }, [responseTimeRange]);

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, any> = {
      Critical: 'destructive',
      High: 'default',
      Medium: 'secondary',
      Low: 'outline',
    };
    return variants[priority] || 'default';
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      Open: 'bg-brand-primary-light text-brand-primary',
      InProgress: 'bg-brand-warning-light text-brand-warning',
      Resolved: 'bg-brand-success-light text-brand-success',
      Closed: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Support Dashboard</h1>
        <p className="text-muted-foreground">Zoho support system analytics and ticket management</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-error-light rounded-lg">
                <AlertTriangle className="w-6 h-6 text-brand-error" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Open Tickets</p>
                <p className="text-2xl">{statusCount.open}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-warning-light rounded-lg">
                <TrendingUp className="w-6 h-6 text-brand-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl">{statusCount.inProgress}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-success-light rounded-lg">
                <TrendingUp className="w-6 h-6 text-brand-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Resolved</p>
                <p className="text-2xl">{statusCount.resolved}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-primary-light rounded-lg">
                <Clock className="w-6 h-6 text-brand-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Response</p>
                <p className="text-2xl">{avgResponseTime}m</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Ticket Volume</CardTitle>
              <ChartControls
                chartType={volumeChartType}
                onChartTypeChange={setVolumeChartType}
                timeRange={volumeTimeRange}
                onTimeRangeChange={setVolumeTimeRange}
              />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer key={`volume-${volumeChartType}`} width="100%" height={300}>
              {volumeChartType === 'line' ? (
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Line type="monotone" dataKey="tickets" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="Created" />
                  <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Resolved" />
                </LineChart>
              ) : volumeChartType === 'area' ? (
                <AreaChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Area type="monotone" dataKey="tickets" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} name="Created" />
                  <Area type="monotone" dataKey="resolved" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} name="Resolved" />
                </AreaChart>
              ) : (
                <BarChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Bar dataKey="tickets" fill="#3b82f6" name="Created" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resolved" fill="#10b981" name="Resolved" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Response Time</CardTitle>
              <ChartControls
                chartType={responseChartType}
                onChartTypeChange={setResponseChartType}
                timeRange={responseTimeRange}
                onTimeRangeChange={setResponseTimeRange}
              />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer key={`response-${responseChartType}`} width="100%" height={300}>
              {responseChartType === 'bar' ? (
                <BarChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Bar dataKey="avgResponse" fill="#3b82f6" name="Avg Response (min)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" fill="#cbd5e1" name="Target (60 min)" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : responseChartType === 'line' ? (
                <LineChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Line type="monotone" dataKey="avgResponse" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="Avg Response (min)" />
                  <Line type="monotone" dataKey="target" stroke="#cbd5e1" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Target (60 min)" />
                </LineChart>
              ) : (
                <AreaChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Area type="monotone" dataKey="avgResponse" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} name="Avg Response (min)" />
                  <Area type="monotone" dataKey="target" stroke="#cbd5e1" fill="#cbd5e1" fillOpacity={0.1} strokeWidth={2} strokeDasharray="5 5" name="Target (60 min)" />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Priority Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Priority Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {priorityStats.map((stat) => (
              <div key={stat.priority} className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded ${stat.color}`} />
                <div>
                  <p className="text-sm text-muted-foreground">{stat.priority}</p>
                  <p className="text-xl">{stat.count}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Tickets Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Tickets</CardTitle>
        </CardHeader>
        <CardContent>
          {supportTickets.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead>Response Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {supportTickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-mono text-sm">{ticket.ticketId}</TableCell>
                    <TableCell>{ticket.title}</TableCell>
                    <TableCell>
                      <Badge variant={getPriorityBadge(ticket.priority)}>
                        {ticket.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(ticket.status)}`}>
                        {ticket.status}
                      </span>
                    </TableCell>
                    <TableCell>{ticket.assigneeName || 'Unassigned'}</TableCell>
                    <TableCell>{ticket.responseTime ? `${ticket.responseTime}m` : 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No tickets found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Team Goals Widget */}
      <TeamGoalsWidget 
        teamId="support"
        teamName="Support"
        teamColor="#10B981"
        currentMetrics={{
          performance: 87,
          satisfaction: 84,
          productivity: 92
        }}
        milestones={mockMilestones}
      />
    </div>
  );
}