import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Badge } from '@/app/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Code, CheckCircle, XCircle, Clock, GitBranch } from 'lucide-react';
import { useAppStore } from '@/app/hooks/useAppStore';
import { TeamGoalsWidget } from '@/app/components/teams/TeamGoalsWidget';
import { ChartControls, type ChartType } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

export function ProductDashboard() {
  const { builds, reads } = useAppStore('builds', 'teams');
  const TEAM_COLOR = reads.getTeamColor('product');
  const [durationChartType, setDurationChartType] =
    useChartPreferences('product-duration', { chartType: 'line' as ChartType });
  const [branchChartType, setBranchChartType] =
    useChartPreferences('product-branches', { chartType: 'bar' as ChartType });

  const mockMilestones = [
    {
      id: 'M-PRODUCT-1',
      title: 'Build Success Rate',
      targetValue: 95,
      metric: 'performance' as const,
      targetDate: new Date('2026-03-31'),
      teamId: 'product',
      color: '#F59E0B',
      status: 'active' as const
    },
  ];

  // Compute metrics from store data
  const successBuilds = builds.filter(b => b.status === 'Success');
  const failedBuilds = builds.filter(b => b.status === 'Failed');
  const successRate = builds.length > 0 ? Math.round((successBuilds.length / builds.length) * 100) : 0;
  const avgBuildTime = builds.length > 0
    ? Math.round(builds.reduce((sum, b) => sum + b.duration, 0) / builds.length)
    : 0;
  
  // Count today's builds
  const today = new Date().toISOString().split('T')[0];
  const todayBuilds = builds.filter(b => b.createdAt.startsWith(today)).length;

  // Calculate branch activity
  const branchActivity = builds.reduce((acc, build) => {
    const existing = acc.find(item => item.branch === build.branch);
    const isSuccess = build.status === 'Success';
    if (existing) {
      existing.count += 1;
      if (isSuccess) existing.success += 1;
    } else {
      acc.push({
        branch: build.branch || 'unknown',
        count: 1,
        success: isSuccess ? 1 : 0,
      });
    }
    return acc;
  }, [] as { branch: string; count: number; success: number }[]);

  // Build duration trend
  const buildDurationTrend = builds.slice(0, 10).reverse().map((b, i) => ({
    build: `#${b.buildNumber || i + 1}`,
    duration: Math.floor(b.duration / 60),
    target: 4,
  }));

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatTimestamp = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  };

  const getStatusColor = (status: string) => {
    if (status === 'Success') return 'text-brand-success bg-brand-success-light';
    if (status === 'Failed') return 'text-brand-error bg-brand-error-light';
    if (status === 'Running') return 'text-brand-primary bg-brand-primary-light';
    return 'text-gray-600 bg-gray-100';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Product Dashboard</h1>
        <p className="text-muted-foreground">Azure DevOps build pipelines and deployment metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-success-light rounded-lg">
                <CheckCircle className="w-6 h-6 text-brand-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-2xl">{successRate}%</p>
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
                <p className="text-sm text-muted-foreground">Avg Build Time</p>
                <p className="text-2xl">{formatTime(avgBuildTime)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-secondary-light rounded-lg">
                <Code className="w-6 h-6 text-brand-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Today's Builds</p>
                <p className="text-2xl">{todayBuilds}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-error-light rounded-lg">
                <XCircle className="w-6 h-6 text-brand-error" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Failed Builds</p>
                <p className="text-2xl">{failedBuilds.length}</p>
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
              <CardTitle>Build Duration Trend (Last 10 Builds)</CardTitle>
              <ChartControls chartType={durationChartType} onChartTypeChange={setDurationChartType} />
            </div>
          </CardHeader>
          <CardContent>
            {buildDurationTrend.length > 0 ? (
              <ResponsiveContainer key={`duration-${durationChartType}`} width="100%" height={300}>
                {durationChartType === 'line' ? (
                  <LineChart data={buildDurationTrend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="build" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} label={{ value: 'Minutes', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Line type="monotone" dataKey="duration" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="Duration" />
                    <Line type="monotone" dataKey="target" stroke="#cbd5e1" strokeDasharray="5 5" dot={false} name="Target" />
                  </LineChart>
                ) : durationChartType === 'area' ? (
                  <AreaChart data={buildDurationTrend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="build" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} label={{ value: 'Minutes', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Area type="monotone" dataKey="duration" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} name="Duration" />
                    <Area type="monotone" dataKey="target" stroke="#cbd5e1" fill="#cbd5e1" fillOpacity={0.1} strokeDasharray="5 5" name="Target" />
                  </AreaChart>
                ) : (
                  <BarChart data={buildDurationTrend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="build" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} label={{ value: 'Minutes', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Bar dataKey="duration" fill="#3b82f6" name="Duration" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="target" fill="#cbd5e1" name="Target" radius={[4, 4, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No build data available for chart
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Branch Activity</CardTitle>
              <ChartControls chartType={branchChartType} onChartTypeChange={setBranchChartType} />
            </div>
          </CardHeader>
          <CardContent>
            {branchActivity.length > 0 ? (
              <ResponsiveContainer key={`branch-${branchChartType}`} width="100%" height={300}>
                {branchChartType === 'bar' ? (
                  <BarChart data={branchActivity}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="branch" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Bar dataKey="success" fill="#10b981" name="Successful" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="count" fill="#cbd5e1" name="Total" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : branchChartType === 'line' ? (
                  <LineChart data={branchActivity}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="branch" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Line type="monotone" dataKey="success" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Successful" />
                    <Line type="monotone" dataKey="count" stroke="#cbd5e1" strokeWidth={2} dot={{ r: 3 }} name="Total" />
                  </LineChart>
                ) : (
                  <AreaChart data={branchActivity}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="branch" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Area type="monotone" dataKey="success" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} name="Successful" />
                    <Area type="monotone" dataKey="count" stroke="#cbd5e1" fill="#cbd5e1" fillOpacity={0.1} strokeWidth={2} name="Total" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No build data available for chart
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Builds Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Builds</CardTitle>
        </CardHeader>
        <CardContent>
          {builds.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Build</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {builds.map((build) => (
                  <TableRow key={build.id}>
                    <TableCell className="font-mono text-sm">
                      <div>
                        <p>#{build.buildNumber}</p>
                        <p className="text-xs text-muted-foreground">{build.buildDefinitionName}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <GitBranch className="w-4 h-4 text-brand-secondary" />
                        <span className="text-sm">{build.branch}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(build.status)}>
                        {build.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{build.authorName || 'Unknown'}</TableCell>
                    <TableCell>{formatTime(build.duration)}</TableCell>
                    <TableCell>{formatTimestamp(build.startTime)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No builds found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Team Goals Widget */}
      <TeamGoalsWidget 
        teamId="product"
        teamName="Product"
        teamColor={TEAM_COLOR}
        currentMetrics={{
          performance: successRate,
          satisfaction: 85,
          productivity: 88
        }}
        milestones={mockMilestones}
      />
    </div>
  );
}