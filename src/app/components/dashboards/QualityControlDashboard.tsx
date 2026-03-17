import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Badge } from '@/app/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Award, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { useAppStore } from '@/app/hooks/useAppStore';
import { TeamGoalsWidget } from '@/app/components/teams/TeamGoalsWidget';
import { ChartControls, type ChartType } from '@/app/components/ui/ChartControls';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

export function QualityControlDashboard() {
  const { qualityScores, qualityRecommendations, reads } = useAppStore('quality', 'qualityRecommendations', 'teams');
  const TEAM_COLOR = reads.getTeamColor('quality');
  const [trendChartType, setTrendChartType] =
    useChartPreferences('quality-trends', { chartType: 'line' as ChartType });
  const [categoryChartType, setCategoryChartType] =
    useChartPreferences('quality-categories', { chartType: 'bar' as ChartType });

  const mockMilestones = [
    {
      id: 'M-QUALITY-1',
      title: 'Quality Score Target',
      targetValue: 95,
      metric: 'performance' as const,
      targetDate: new Date('2026-03-31'),
      teamId: 'quality',
      color: '#EF4444',
      status: 'active' as const
    },
  ];

  // Compute metrics from store data
  const avgScore = qualityScores.length > 0
    ? Math.round(qualityScores.reduce((sum, s) => sum + s.score, 0) / qualityScores.length)
    : 0;
  const criticalIssues = qualityRecommendations.filter(r => r.severity === 'Critical').length;
  const resolvedIssues = qualityRecommendations.filter(r => r.status === 'Resolved').length;
  const improvingCount = qualityScores.filter(s => s.trend === 'Improving').length;
  const trendsPositive = qualityScores.length > 0 ? Math.round((improvingCount / qualityScores.length) * 100) : 0;

  // Prepare radar chart data for latest scores
  const radarData = qualityScores.slice(0, 1).map(score => [
    { metric: 'Test Coverage', value: score.testCoverage || 0, fullMark: 100 },
    { metric: 'Code Quality', value: score.codeQuality || 0, fullMark: 100 },
    { metric: 'Performance', value: score.performanceScore || 0, fullMark: 100 },
    { metric: 'Security', value: score.securityScore || 0, fullMark: 100 },
    { metric: 'Bug Density', value: Math.max(0, 100 - (score.bugDensity || 0)), fullMark: 100 },
  ])[0] || [];

  // Prepare trend chart data
  const trendData = qualityScores.slice(-10).reverse().map((score, i) => ({
    evaluation: `#${i + 1}`,
    overall: score.overallScore,
    testCoverage: score.testCoverage,
    codeQuality: score.codeQuality,
  }));

  // Group recommendations by category
  const categoryStats = qualityRecommendations.reduce((acc, rec) => {
    const category = rec.category || 'Other';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categoryData = Object.entries(categoryStats).map(([name, value]) => ({ name, value }));

  const getSeverityColor = (severity: string) => {
    if (severity === 'Critical') return 'destructive' as const;
    if (severity === 'High') return 'default' as const;
    if (severity === 'Medium') return 'secondary' as const;
    return 'outline' as const;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      Open: 'bg-brand-primary-light text-brand-primary',
      InProgress: 'bg-brand-warning-light text-brand-warning',
      Resolved: 'bg-brand-success-light text-brand-success',
      Dismissed: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Quality Control Dashboard</h1>
        <p className="text-muted-foreground">Code quality metrics and improvement recommendations</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-primary-light rounded-lg">
                <Award className="w-6 h-6 text-brand-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Quality Score</p>
                <p className="text-2xl">{avgScore}/100</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-error-light rounded-lg">
                <AlertTriangle className="w-6 h-6 text-brand-error" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Critical Issues</p>
                <p className="text-2xl">{criticalIssues}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-success-light rounded-lg">
                <CheckCircle className="w-6 h-6 text-brand-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Resolved Issues</p>
                <p className="text-2xl">{resolvedIssues}</p>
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
                <p className="text-sm text-muted-foreground">Trends Positive</p>
                <p className="text-2xl">{trendsPositive}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Latest Quality Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="Score" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No quality data available for chart
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <CardTitle>Quality Score Trends</CardTitle>
              <ChartControls chartType={trendChartType} onChartTypeChange={setTrendChartType} />
            </div>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <ResponsiveContainer key={`trend-${trendChartType}`} width="100%" height={300}>
                {trendChartType === 'line' ? (
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="evaluation" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Line type="monotone" dataKey="overall" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="Overall" />
                    <Line type="monotone" dataKey="testCoverage" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Test Coverage" />
                    <Line type="monotone" dataKey="codeQuality" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} name="Code Quality" />
                  </LineChart>
                ) : trendChartType === 'area' ? (
                  <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="evaluation" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Area type="monotone" dataKey="overall" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} name="Overall" />
                    <Area type="monotone" dataKey="testCoverage" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} name="Test Coverage" />
                    <Area type="monotone" dataKey="codeQuality" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} name="Code Quality" />
                  </AreaChart>
                ) : (
                  <BarChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="evaluation" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Bar dataKey="overall" fill="#3b82f6" name="Overall" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="testCoverage" fill="#10b981" name="Test Coverage" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="codeQuality" fill="#8b5cf6" name="Code Quality" radius={[4, 4, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No quality data available for chart
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommendations by Category */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <CardTitle>Recommendations by Category</CardTitle>
            <ChartControls chartType={categoryChartType} onChartTypeChange={setCategoryChartType} />
          </div>
        </CardHeader>
        <CardContent>
          {categoryData.length > 0 ? (
            <ResponsiveContainer key={`category-${categoryChartType}`} width="100%" height={250}>
              {categoryChartType === 'bar' ? (
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="value" fill="#3b82f6" name="Count" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : categoryChartType === 'line' ? (
                <LineChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Count" />
                </LineChart>
              ) : (
                <AreaChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} name="Count" />
                </AreaChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground">
              No recommendations available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommendations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Active Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          {qualityRecommendations.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned To</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {qualityRecommendations.map((rec) => (
                  <TableRow key={rec.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{rec.title}</p>
                        <p className="text-xs text-muted-foreground">{rec.description?.substring(0, 60)}...</p>
                      </div>
                    </TableCell>
                    <TableCell>{rec.projectName || 'N/A'}</TableCell>
                    <TableCell>{rec.category}</TableCell>
                    <TableCell>
                      <Badge variant={getSeverityColor(rec.severity)}>
                        {rec.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(rec.status)}`}>
                        {rec.status}
                      </span>
                    </TableCell>
                    <TableCell>{rec.assignedTo || 'Unassigned'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No recommendations found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Team Goals Widget */}
      <TeamGoalsWidget 
        teamId="quality"
        teamName="Quality Control"
        teamColor={TEAM_COLOR}
        currentMetrics={{
          performance: avgScore,
          satisfaction: 90,
          productivity: 85
        }}
        milestones={mockMilestones}
      />
    </div>
  );
}