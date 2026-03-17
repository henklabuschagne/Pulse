import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Progress } from '@/app/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Briefcase, DollarSign, Calendar, TrendingUp } from 'lucide-react';
import { useAppStore } from '@/app/hooks/useAppStore';
import { TeamGoalsWidget } from '@/app/components/teams/TeamGoalsWidget';
import { ChartControls, type ChartType } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

export function ImplementationDashboard() {
  const { projects, reads } = useAppStore('projects', 'teams');
  const TEAM_COLOR = reads.getTeamColor('implementation');
  const [budgetChartType, setBudgetChartType] =
    useChartPreferences('implementation-budget', { chartType: 'bar' as ChartType });
  const [progressChartType, setProgressChartType] =
    useChartPreferences('implementation-progress', { chartType: 'bar' as ChartType });

  const mockMilestones = [
    {
      id: 'M-IMPL-1',
      title: 'On-Time Delivery Rate',
      targetValue: 95,
      metric: 'performance' as const,
      targetDate: new Date('2026-06-30'),
      teamId: 'implementation',
      color: '#10B981',
      status: 'active' as const
    },
  ];

  // Compute metrics from store data
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);
  const avgProgress = projects.length > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length) : 0;
  const activeProjects = projects.filter(p => p.status === 'InProgress').length;
  const onTimeProjects = projects.filter(p => {
    const deadline = new Date(p.deadline);
    return deadline >= new Date() || p.status === 'Completed';
  }).length;

  const budgetUtilization = projects.map(p => ({
    name: p.name.substring(0, 15),
    budget: p.budget,
    spent: p.spent,
    remaining: p.budget - p.spent,
  })).slice(0, 8);

  const projectTimeline = projects.map(p => ({
    name: p.name.substring(0, 15),
    progress: p.progress,
    target: 100,
  })).slice(0, 8);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      Planning: 'bg-brand-primary-light text-brand-primary',
      InProgress: 'bg-brand-warning-light text-brand-warning',
      Review: 'bg-brand-secondary-light text-brand-secondary',
      Completed: 'bg-brand-success-light text-brand-success',
      OnHold: 'bg-gray-100 text-gray-800',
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
        <h1 className="text-3xl mb-2">Implementation Dashboard</h1>
        <p className="text-muted-foreground">Avaza project tracking and resource management</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-primary-light rounded-lg">
                <Briefcase className="w-6 h-6 text-brand-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Projects</p>
                <p className="text-2xl">{activeProjects}</p>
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
                <p className="text-sm text-muted-foreground">Total Budget</p>
                <p className="text-2xl">{formatCurrency(totalBudget)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-secondary-light rounded-lg">
                <TrendingUp className="w-6 h-6 text-brand-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Progress</p>
                <p className="text-2xl">{avgProgress}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-lg">
                <Calendar className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">On Schedule</p>
                <p className="text-2xl">{onTimeProjects}/{projects.length}</p>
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
              <CardTitle>Budget Utilization by Project</CardTitle>
              <ChartControls chartType={budgetChartType} onChartTypeChange={setBudgetChartType} />
            </div>
          </CardHeader>
          <CardContent>
            {budgetUtilization.length > 0 ? (
              <ResponsiveContainer key={`budget-${budgetChartType}`} width="100%" height={300}>
                {budgetChartType === 'bar' ? (
                  <BarChart data={budgetUtilization} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis type="number" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => formatCurrency(Number(value))} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Bar dataKey="spent" fill="#10b981" name="Spent" stackId="a" />
                    <Bar dataKey="remaining" fill="#cbd5e1" name="Remaining" stackId="a" />
                  </BarChart>
                ) : budgetChartType === 'line' ? (
                  <LineChart data={budgetUtilization}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => formatCurrency(Number(value))} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Line type="monotone" dataKey="spent" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Spent" />
                    <Line type="monotone" dataKey="remaining" stroke="#cbd5e1" strokeWidth={2} dot={{ r: 3 }} name="Remaining" />
                  </LineChart>
                ) : (
                  <AreaChart data={budgetUtilization}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => formatCurrency(Number(value))} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Area type="monotone" dataKey="spent" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} name="Spent" />
                    <Area type="monotone" dataKey="remaining" stroke="#cbd5e1" fill="#cbd5e1" fillOpacity={0.1} strokeWidth={2} name="Remaining" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No project data available for chart
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Project Progress</CardTitle>
              <ChartControls chartType={progressChartType} onChartTypeChange={setProgressChartType} />
            </div>
          </CardHeader>
          <CardContent>
            {projectTimeline.length > 0 ? (
              <ResponsiveContainer key={`progress-${progressChartType}`} width="100%" height={300}>
                {progressChartType === 'bar' ? (
                  <BarChart data={projectTimeline} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Bar dataKey="progress" fill="#3b82f6" name="Progress %" radius={[0, 8, 8, 0]} />
                  </BarChart>
                ) : progressChartType === 'line' ? (
                  <LineChart data={projectTimeline}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Line type="monotone" dataKey="progress" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Progress %" />
                  </LineChart>
                ) : (
                  <AreaChart data={projectTimeline}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Area type="monotone" dataKey="progress" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} name="Progress %" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No project data available for chart
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Budget Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Budget Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground">Total Allocated</p>
                <p className="text-2xl">{formatCurrency(totalBudget)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl">{formatCurrency(totalSpent)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Utilization</p>
                <p className="text-2xl">{totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%</p>
              </div>
            </div>
            <Progress value={totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Project Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          {projects.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Spent</TableHead>
                  <TableHead>Deadline</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{project.name}</p>
                        <p className="text-xs text-muted-foreground">{project.projectId}</p>
                      </div>
                    </TableCell>
                    <TableCell>{project.clientName}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(project.status)}`}>
                        {project.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Progress value={project.progress} className="h-2" />
                        <p className="text-xs text-muted-foreground">{project.progress}%</p>
                      </div>
                    </TableCell>
                    <TableCell>{formatCurrency(project.budget)}</TableCell>
                    <TableCell>{formatCurrency(project.spent)}</TableCell>
                    <TableCell>{formatDate(project.deadline)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No projects found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Team Goals Widget */}
      <TeamGoalsWidget 
        teamId="implementation"
        teamName="Implementation"
        teamColor={TEAM_COLOR}
        currentMetrics={{
          performance: avgProgress,
          satisfaction: 88,
          productivity: 92
        }}
        milestones={mockMilestones}
      />
    </div>
  );
}