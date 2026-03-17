import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  Award,
  Users,
  Target,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Calendar,
  Clock,
  Zap,
  AlertCircle,
  ThumbsUp,
  BarChart3,
  Flag,
  Plus,
  Edit2,
  Trash2,
  Filter,
  LineChart as LineChartIcon,
  AreaChart as AreaChartIcon
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ReferenceLine } from 'recharts';
import { toast } from 'sonner';
import { useAppStore } from '@/app/hooks/useAppStore';
import { useChartPreferences } from '@/app/hooks/useChartPreferences';

interface TeamPerformance {
  teamId: string;
  teamName: string;
  color: string;
  overallScore: number;
  productivity: number;
  quality: number;
  velocity: number;
  satisfaction: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
}

interface Achievement {
  id: string;
  teamId: string;
  teamName: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  date: Date;
  metrics: string;
}

interface Issue {
  id: string;
  teamId: string;
  teamName: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'performance' | 'resource' | 'quality' | 'process';
  affectedAreas: string[];
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  impact: string;
  effort: string;
  affectedTeams: string[];
  expectedOutcome: string;
}

interface Milestone {
  id: string;
  title: string;
  targetValue: number;
  metric: 'performance' | 'satisfaction' | 'productivity';
  targetDate: Date;
  teamId: string | 'all';
  color: string;
  status: 'active' | 'achieved' | 'missed';
}

type TimeRange = '6M' | '12M' | '2Y' | '5Y';
type ChartType = 'line' | 'area' | 'bar';

export function DirectorInsights() {
  const { teams, reads, teamMembers, employeeUtilization, projects } = useAppStore('teams', 'teamMembers', 'utilization', 'projects', 'preferences');
  const fc = reads.formatCurrency;
  const [selectedPeriod, setSelectedPeriod] = useState('q1-2026');
  const [selectedTeamForDrilldown, setSelectedTeamForDrilldown] = useState<string | null>(null);
  const [isDrilldownOpen, setIsDrilldownOpen] = useState(false);
  const [chartType, setChartType, timeRange, setTimeRange] =
    useChartPreferences<ChartType, TimeRange>('director-insights', { chartType: 'line', timeRange: '12M' });
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('all');
  const [isMilestoneDialogOpen, setIsMilestoneDialogOpen] = useState(false);
  const [isEditMilestoneDialogOpen, setIsEditMilestoneDialogOpen] = useState(false);
  const [milestones, setMilestones] = useState<Milestone[]>([
    {
      id: 'M1',
      title: 'Q1 Performance Target',
      targetValue: 85,
      metric: 'performance',
      targetDate: new Date('2026-03-31'),
      teamId: 'all',
      color: '#3B82F6',
      status: 'active'
    },
    {
      id: 'M2',
      title: 'Support Excellence Goal',
      targetValue: 90,
      metric: 'satisfaction',
      targetDate: new Date('2026-02-28'),
      teamId: 'support',
      color: '#10B981',
      status: 'achieved'
    },
    {
      id: 'M3',
      title: 'Marketing Revival Target',
      targetValue: 80,
      metric: 'performance',
      targetDate: new Date('2026-04-30'),
      teamId: 'marketing',
      color: '#EC4899',
      status: 'active'
    },
  ]);
  const [newMilestone, setNewMilestone] = useState<Partial<Milestone>>({
    title: '',
    targetValue: 85,
    metric: 'performance',
    targetDate: new Date(),
    teamId: 'all',
    color: '#3B82F6',
  });

  // Mock performance metrics keyed by teamId — colors and names sourced from the store
  const teamMetrics: Record<string, Omit<TeamPerformance, 'teamId' | 'teamName' | 'color'>> = {
    support:        { overallScore: 87, productivity: 92, quality: 85, velocity: 88, satisfaction: 84, trend: 'up', trendValue: 5 },
    implementation: { overallScore: 82, productivity: 85, quality: 88, velocity: 78, satisfaction: 77, trend: 'up', trendValue: 3 },
    clients:        { overallScore: 91, productivity: 90, quality: 93, velocity: 90, satisfaction: 91, trend: 'up', trendValue: 7 },
    product:        { overallScore: 78, productivity: 75, quality: 82, velocity: 80, satisfaction: 75, trend: 'down', trendValue: -4 },
    quality:        { overallScore: 85, productivity: 88, quality: 90, velocity: 82, satisfaction: 80, trend: 'stable', trendValue: 0 },
    sales:          { overallScore: 89, productivity: 92, quality: 87, velocity: 88, satisfaction: 89, trend: 'up', trendValue: 6 },
    marketing:      { overallScore: 73, productivity: 70, quality: 75, velocity: 74, satisfaction: 73, trend: 'down', trendValue: -5 },
    businessdev:    { overallScore: 80, productivity: 82, quality: 79, velocity: 81, satisfaction: 78, trend: 'stable', trendValue: 1 },
  };

  const teamPerformance: TeamPerformance[] = useMemo(() =>
    teams
      .filter(t => t.id in teamMetrics)
      .map(t => ({
        teamId: t.id,
        teamName: t.name,
        color: t.color,
        ...teamMetrics[t.id],
      })),
    [teams]
  );

  const achievements: Achievement[] = useMemo(() => [
    {
      id: 'A1',
      teamId: 'clients',
      teamName: reads.getTeamById('clients')?.name ?? 'Client Services',
      title: 'Record Customer Satisfaction',
      description: 'Achieved highest quarterly customer satisfaction score of 94%, exceeding target by 9 points',
      impact: 'high',
      date: new Date('2026-01-28'),
      metrics: '94% CSAT, 12% improvement'
    },
    {
      id: 'A2',
      teamId: 'support',
      teamName: reads.getTeamById('support')?.name ?? 'Support',
      title: 'Response Time Improvement',
      description: 'Reduced average first response time from 4.2hrs to 1.8hrs through process optimization',
      impact: 'high',
      date: new Date('2026-01-25'),
      metrics: '57% reduction in response time'
    },
    {
      id: 'A3',
      teamId: 'sales',
      teamName: reads.getTeamById('sales')?.name ?? 'Sales',
      title: 'Revenue Target Exceeded',
      description: 'Q1 revenue exceeded target by 18%, with 23 new enterprise deals closed',
      impact: 'high',
      date: new Date('2026-01-30'),
      metrics: `${fc(2400000, { compact: true })} ARR added`
    },
    {
      id: 'A4',
      teamId: 'implementation',
      teamName: reads.getTeamById('implementation')?.name ?? 'Implementation',
      title: 'Zero Failed Implementations',
      description: 'Completed 15 implementations with 100% success rate and average 2 weeks ahead of schedule',
      impact: 'medium',
      date: new Date('2026-01-22'),
      metrics: '15/15 success rate'
    },
    {
      id: 'A5',
      teamId: 'quality',
      teamName: reads.getTeamById('quality')?.name ?? 'Quality',
      title: 'Bug Resolution Rate',
      description: 'Achieved 98% bug resolution within SLA, highest in company history',
      impact: 'medium',
      date: new Date('2026-01-20'),
      metrics: '98% within SLA'
    },
  ], [reads]);

  const issues: Issue[] = useMemo(() => [
    {
      id: 'I1',
      teamId: 'marketing',
      teamName: reads.getTeamById('marketing')?.name ?? 'Marketing',
      title: 'Declining Campaign Performance',
      description: 'Lead generation down 23% compared to previous quarter. Conversion rates dropping across all channels.',
      severity: 'critical',
      category: 'performance',
      affectedAreas: ['Lead Generation', 'Conversion Rate', 'Campaign ROI']
    },
    {
      id: 'I2',
      teamId: 'product',
      teamName: reads.getTeamById('product')?.name ?? 'Product',
      title: 'Resource Capacity Constraints',
      description: 'Team operating at 140% capacity with 8 critical features delayed. Burnout risk identified.',
      severity: 'high',
      category: 'resource',
      affectedAreas: ['Feature Delivery', 'Team Morale', 'Product Roadmap']
    },
    {
      id: 'I3',
      teamId: 'product',
      teamName: reads.getTeamById('product')?.name ?? 'Product',
      title: 'Technical Debt Accumulation',
      description: 'Technical debt increased 35% this quarter, impacting development velocity and system stability.',
      severity: 'high',
      category: 'quality',
      affectedAreas: ['Development Speed', 'System Stability', 'Code Quality']
    },
    {
      id: 'I4',
      teamId: 'businessdev',
      teamName: reads.getTeamById('businessdev')?.name ?? 'Business Dev',
      title: 'Partnership Pipeline Stagnation',
      description: 'Only 2 new partnerships initiated vs 8 target. Partner onboarding process taking 3x longer than planned.',
      severity: 'medium',
      category: 'process',
      affectedAreas: ['Partnership Growth', 'Onboarding Efficiency']
    },
    {
      id: 'I5',
      teamId: 'marketing',
      teamName: reads.getTeamById('marketing')?.name ?? 'Marketing',
      title: 'Content Production Bottleneck',
      description: 'Content calendar 40% behind schedule due to approval process delays and resource constraints.',
      severity: 'medium',
      category: 'process',
      affectedAreas: ['Content Delivery', 'Brand Awareness']
    },
  ], [reads]);

  const recommendations: Recommendation[] = [
    {
      id: 'R1',
      title: 'Expand Product Team by 3 Engineers',
      description: 'Critical resource gap in Product team causing delays and burnout. Recommend immediate hiring of 2 senior and 1 mid-level engineers.',
      priority: 'high',
      impact: 'Reduce delivery delays by 40%, improve team morale, accelerate roadmap execution',
      effort: `2-3 months hiring timeline, ${fc(450000, { compact: true })} annual cost`,
      affectedTeams: ['Product'],
      expectedOutcome: 'Team capacity to 100%, roadmap back on track by Q2'
    },
    {
      id: 'R2',
      title: 'Marketing Strategy Realignment',
      description: 'Current marketing channels underperforming. Recommend shift to content marketing and strategic partnerships.',
      priority: 'high',
      impact: 'Increase lead quality by 30%, reduce CAC by 25%',
      effort: `1 month planning, ${fc(80000, { compact: true })} budget reallocation`,
      affectedTeams: ['Marketing', 'Business Dev'],
      expectedOutcome: 'Improved lead gen by Q2, better ROI'
    },
    {
      id: 'R3',
      title: 'Technical Debt Reduction Sprint',
      description: 'Allocate 20% of Product team capacity to technical debt reduction for next 2 quarters.',
      priority: 'high',
      impact: 'Improve velocity by 25%, reduce production incidents by 40%',
      effort: '6 months, no additional cost',
      affectedTeams: ['Product', 'Quality'],
      expectedOutcome: 'Healthier codebase, faster feature delivery'
    },
    {
      id: 'R4',
      title: 'Cross-Team Collaboration Framework',
      description: 'Implement structured collaboration framework between Sales, Support, and Client Services to improve handoffs.',
      priority: 'medium',
      impact: 'Reduce onboarding friction by 30%, improve CSAT by 5%',
      effort: '2 weeks planning, 1 month rollout',
      affectedTeams: ['Sales', 'Support', 'Client Services'],
      expectedOutcome: 'Smoother customer experience, better retention'
    },
    {
      id: 'R5',
      title: 'Marketing Automation Implementation',
      description: 'Deploy marketing automation platform to streamline content approval and campaign management.',
      priority: 'medium',
      impact: 'Reduce content production time by 50%, improve campaign efficiency',
      effort: `6 weeks implementation, ${fc(30000, { compact: true })} annual cost`,
      affectedTeams: ['Marketing'],
      expectedOutcome: 'Meet content calendar targets by Q2'
    },
  ];

  // Generate time series data based on selected range
  const generateTimeSeriesData = (range: TimeRange, teamId: string) => {
    const dataPoints: any[] = [];
    const now = new Date();
    let monthsToGenerate = 0;
    
    switch (range) {
      case '6M': monthsToGenerate = 6; break;
      case '12M': monthsToGenerate = 12; break;
      case '2Y': monthsToGenerate = 24; break;
      case '5Y': monthsToGenerate = 60; break;
    }

    const selectedTeam = teamPerformance.find(t => t.teamId === teamId);
    const currentPerf = selectedTeam?.overallScore || 85;
    const currentSat = selectedTeam?.satisfaction || 85;
    const currentProd = selectedTeam?.productivity || 85;

    for (let i = monthsToGenerate - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthYear = date.toLocaleDateString('en-US', { month: 'short', year: range === '5Y' ? '2-digit' : undefined });
      
      // Generate realistic trending data
      const variance = Math.random() * 10 - 5;
      const trend = (monthsToGenerate - i) / monthsToGenerate;
      
      dataPoints.push({
        month: monthYear,
        performance: Math.round(Math.max(60, Math.min(100, currentPerf - 10 + trend * 10 + variance))),
        satisfaction: Math.round(Math.max(60, Math.min(100, currentSat - 8 + trend * 8 + variance))),
        productivity: Math.round(Math.max(60, Math.min(100, currentProd - 12 + trend * 12 + variance))),
      });
    }

    return dataPoints;
  };

  const getFilteredTrendData = () => {
    if (selectedTeamFilter === 'all') {
      // Average across all teams
      return generateTimeSeriesData(timeRange, 'all');
    } else {
      // Specific team data
      return generateTimeSeriesData(timeRange, selectedTeamFilter);
    }
  };

  const trendData = getFilteredTrendData();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-brand-error bg-brand-error-light border-brand-error-mid';
      case 'high': return 'text-brand-warning bg-brand-warning-light border-brand-warning-mid';
      case 'medium': return 'text-brand-warning bg-brand-warning-light border-brand-warning-mid';
      case 'low': return 'text-brand-primary bg-brand-primary-light border-brand-secondary';
      default: return 'text-foreground/80 bg-muted border-border';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-brand-success bg-brand-success-light border-brand-success-mid';
      case 'medium': return 'text-brand-primary bg-brand-primary-light border-brand-secondary';
      case 'low': return 'text-foreground/80 bg-muted border-border';
      default: return 'text-foreground/80 bg-muted border-border';
    }
  };

  const averageScore = Math.round(teamPerformance.reduce((acc, team) => acc + team.overallScore, 0) / teamPerformance.length);
  const highPerformingTeams = teamPerformance.filter(t => t.overallScore >= 85).length;
  const needsAttention = teamPerformance.filter(t => t.overallScore < 80).length;

  const handleTeamDrilldown = (teamId: string) => {
    setSelectedTeamForDrilldown(teamId);
    setIsDrilldownOpen(true);
  };

  const selectedTeam = teamPerformance.find(t => t.teamId === selectedTeamForDrilldown);

  // Compute drilldown key metrics from store data
  const drilldownMetrics = useMemo(() => {
    if (!selectedTeamForDrilldown) return { teamSize: 0, utilization: 0, projectCount: 0, capacity: 0 };
    const members = reads.getTeamMembers(selectedTeamForDrilldown);
    const teamSize = members.length;
    const teamUtil = employeeUtilization.filter(e => e.teamId === selectedTeamForDrilldown);
    const avgUtilization = teamUtil.length > 0
      ? Math.round(teamUtil.reduce((sum, e) => sum + e.utilizationRate, 0) / teamUtil.length)
      : 0;
    // Count projects where at least one team member is assigned
    const memberIds = new Set(members.map(m => m.id));
    const projectCount = projects.filter(p =>
      p.teamMembers?.some(mid => memberIds.has(mid))
    ).length;
    // Capacity = inverse of over-utilization, clamped to 0–100
    const capacity = Math.max(0, Math.min(100, 100 - Math.max(0, avgUtilization - 80)));
    return { teamSize, utilization: avgUtilization, projectCount, capacity };
  }, [selectedTeamForDrilldown, employeeUtilization, projects, teamMembers, reads]);

  const handleAddMilestone = () => {
    if (!newMilestone.title || !newMilestone.targetValue) {
      toast.error('Please fill in all required fields');
      return;
    }

    const milestone: Milestone = {
      id: `M${milestones.length + 1}`,
      title: newMilestone.title,
      targetValue: newMilestone.targetValue,
      metric: newMilestone.metric || 'performance',
      targetDate: newMilestone.targetDate || new Date(),
      teamId: newMilestone.teamId || 'all',
      color: newMilestone.color || '#3B82F6',
      status: 'active'
    };

    setMilestones([...milestones, milestone]);
    setIsMilestoneDialogOpen(false);
    setNewMilestone({ title: '', targetValue: 85, metric: 'performance', targetDate: new Date(), teamId: 'all', color: '#3B82F6' });
    toast.success('Milestone added successfully');
  };

  const handleDeleteMilestone = (id: string) => {
    if (confirm('Are you sure you want to delete this milestone?')) {
      setMilestones(milestones.filter(m => m.id !== id));
      toast.success('Milestone deleted');
    }
  };

  const getActiveMilestonesForChart = () => {
    return milestones.filter(m => {
      if (selectedTeamFilter === 'all') {
        return m.teamId === 'all';
      } else {
        return m.teamId === selectedTeamFilter || m.teamId === 'all';
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-2">Director Insights</h1>
          <p className="text-muted-foreground">Strategic overview of organizational performance, achievements, and critical gaps</p>
        </div>
        <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="q1-2026">Q1 2026 (Current)</SelectItem>
            <SelectItem value="q4-2025">Q4 2025</SelectItem>
            <SelectItem value="q3-2025">Q3 2025</SelectItem>
            <SelectItem value="fy-2025">FY 2025</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Overall Performance</p>
              <Activity className="h-5 w-5 text-brand-primary" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{averageScore}%</p>
              <div className="flex items-center text-green-600 mb-1">
                <ArrowUpRight className="h-4 w-4" />
                <span className="text-sm font-medium">+3%</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Cross-team average score</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">High Performers</p>
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{highPerformingTeams}</p>
              <span className="text-sm text-muted-foreground mb-1">/ {teamPerformance.length}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Teams scoring 85%+</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Critical Issues</p>
              <AlertTriangle className="h-5 w-5 text-orange-600" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{issues.filter(i => i.severity === 'critical' || i.severity === 'high').length}</p>
              <span className="text-sm text-muted-foreground mb-1">active</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Requiring immediate attention</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Active Milestones</p>
              <Flag className="h-5 w-5 text-purple-600" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{milestones.filter(m => m.status === 'active').length}</p>
              <span className="text-sm text-muted-foreground mb-1">/ {milestones.length}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{milestones.filter(m => m.status === 'achieved').length} achieved this period</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Trends with Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Performance Trends & Milestones</CardTitle>
              <CardDescription>Track progress over time with team-specific goals</CardDescription>
            </div>
            <div className="flex items-center gap-3">
              {/* Team Filter */}
              <Select value={selectedTeamFilter} onValueChange={setSelectedTeamFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teams (Average)</SelectItem>
                  {teams.map(team => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Chart Type Selector */}
              <Select value={chartType} onValueChange={(value: ChartType) => setChartType(value)}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Chart Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="line">
                    <div className="flex items-center gap-2">
                      <LineChartIcon className="h-4 w-4" />
                      <span>Line Chart</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="area">
                    <div className="flex items-center gap-2">
                      <AreaChartIcon className="h-4 w-4" />
                      <span>Area Chart</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="bar">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      <span>Bar Chart</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              {/* Time Range Selector */}
              <div className="flex gap-1 bg-muted rounded-lg p-1">
                {(['6M', '12M', '2Y', '5Y'] as TimeRange[]).map((range) => (
                  <Button
                    key={range}
                    size="sm"
                    variant={timeRange === range ? 'default' : 'ghost'}
                    onClick={() => setTimeRange(range)}
                    className="h-8"
                  >
                    {range}
                  </Button>
                ))}
              </div>

              <Button onClick={() => setIsMilestoneDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Milestone
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            {chartType === 'line' && (
              <RechartsLineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="month" 
                  stroke="#64748b" 
                  angle={timeRange === '5Y' ? -45 : 0}
                  textAnchor={timeRange === '5Y' ? 'end' : 'middle'}
                  height={timeRange === '5Y' ? 80 : 30}
                />
                <YAxis stroke="#64748b" domain={[60, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Legend />
                
                {/* Milestone Reference Lines */}
                {getActiveMilestonesForChart().map((milestone) => {
                  if (milestone.metric === 'performance') {
                    return (
                      <ReferenceLine 
                        key={milestone.id}
                        y={milestone.targetValue} 
                        stroke={milestone.color}
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        label={{ 
                          value: milestone.title, 
                          position: 'insideTopRight',
                          fill: milestone.color,
                          fontSize: 12
                        }}
                      />
                    );
                  }
                  return null;
                })}
                
                <Line 
                  type="monotone" 
                  dataKey="performance" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  name="Performance"
                />
                <Line 
                  type="monotone" 
                  dataKey="satisfaction" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  name="Satisfaction"
                />
                <Line 
                  type="monotone" 
                  dataKey="productivity" 
                  stroke="#f59e0b" 
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  name="Productivity"
                />
              </RechartsLineChart>
            )}

            {chartType === 'area' && (
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorPerformance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSatisfaction" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProductivity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="month" 
                  stroke="#64748b" 
                  angle={timeRange === '5Y' ? -45 : 0}
                  textAnchor={timeRange === '5Y' ? 'end' : 'middle'}
                  height={timeRange === '5Y' ? 80 : 30}
                />
                <YAxis stroke="#64748b" domain={[60, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Legend />
                
                {/* Milestone Reference Lines */}
                {getActiveMilestonesForChart().map((milestone) => {
                  if (milestone.metric === 'performance') {
                    return (
                      <ReferenceLine 
                        key={milestone.id}
                        y={milestone.targetValue} 
                        stroke={milestone.color}
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        label={{ 
                          value: milestone.title, 
                          position: 'insideTopRight',
                          fill: milestone.color,
                          fontSize: 12
                        }}
                      />
                    );
                  }
                  return null;
                })}
                
                <Area 
                  type="monotone" 
                  dataKey="performance" 
                  stroke="#3b82f6" 
                  fillOpacity={1}
                  fill="url(#colorPerformance)" 
                  name="Performance"
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="satisfaction" 
                  stroke="#10b981" 
                  fillOpacity={1}
                  fill="url(#colorSatisfaction)" 
                  name="Satisfaction"
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="productivity" 
                  stroke="#f59e0b" 
                  fillOpacity={1}
                  fill="url(#colorProductivity)" 
                  name="Productivity"
                  strokeWidth={2}
                />
              </AreaChart>
            )}

            {chartType === 'bar' && (
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="month" 
                  stroke="#64748b" 
                  angle={timeRange === '5Y' ? -45 : 0}
                  textAnchor={timeRange === '5Y' ? 'end' : 'middle'}
                  height={timeRange === '5Y' ? 80 : 30}
                />
                <YAxis stroke="#64748b" domain={[60, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Legend />
                
                {/* Milestone Reference Lines */}
                {getActiveMilestonesForChart().map((milestone) => {
                  if (milestone.metric === 'performance') {
                    return (
                      <ReferenceLine 
                        key={milestone.id}
                        y={milestone.targetValue} 
                        stroke={milestone.color}
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        label={{ 
                          value: milestone.title, 
                          position: 'insideTopRight',
                          fill: milestone.color,
                          fontSize: 12
                        }}
                      />
                    );
                  }
                  return null;
                })}
                
                <Bar 
                  dataKey="performance" 
                  fill="#3b82f6" 
                  name="Performance"
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="satisfaction" 
                  fill="#10b981" 
                  name="Satisfaction"
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="productivity" 
                  fill="#f59e0b" 
                  name="Productivity"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            )}
          </ResponsiveContainer>

          {/* Milestones List Below Chart */}
          {getActiveMilestonesForChart().length > 0 && (
            <div className="mt-6 pt-4 border-t">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-foreground/80">Active Milestones</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {milestones.map((milestone) => (
                  <div 
                    key={milestone.id} 
                    className="p-3 rounded-lg border flex items-start justify-between"
                    style={{ borderColor: milestone.color + '40', backgroundColor: milestone.color + '10' }}
                  >
                    <div className="flex items-start gap-2 flex-1">
                      <Flag className="h-4 w-4 mt-0.5" style={{ color: milestone.color }} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium">{milestone.title}</p>
                          <Badge 
                            variant={milestone.status === 'achieved' ? 'default' : 'secondary'}
                            className={milestone.status === 'achieved' ? 'bg-brand-success' : 'bg-muted'}
                          >
                            {milestone.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            {milestone.targetValue}%
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {milestone.targetDate.toLocaleDateString()}
                          </span>
                        </div>
                        {milestone.teamId !== 'all' && (
                          <Badge variant="outline" className="text-xs mt-1">
                            {reads.getTeamById(milestone.teamId)?.name ?? milestone.teamId}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 text-brand-secondary hover:text-brand-error"
                      onClick={() => handleDeleteMilestone(milestone.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="performance">Team Performance</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="issues">Issues & Gaps</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Team Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Team Performance Matrix</CardTitle>
              <CardDescription>Comprehensive performance metrics across all teams</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {teamPerformance.map((team) => (
                  <div
                    key={team.teamId}
                    className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleTeamDrilldown(team.teamId)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-12 rounded"
                          style={{ backgroundColor: team.color }}
                        />
                        <div>
                          <h3 className="font-semibold text-lg">{team.teamName}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              Score: {team.overallScore}%
                            </Badge>
                            {team.trend === 'up' && (
                              <Badge className="bg-green-50 text-green-700 border-green-200">
                                <TrendingUp className="h-3 w-3 mr-1" />
                                +{team.trendValue}%
                              </Badge>
                            )}
                            {team.trend === 'down' && (
                              <Badge className="bg-red-50 text-red-700 border-red-200">
                                <TrendingDown className="h-3 w-3 mr-1" />
                                {team.trendValue}%
                              </Badge>
                            )}
                            {/* Show team-specific milestones */}
                            {milestones.filter(m => m.teamId === team.teamId && m.status === 'active').length > 0 && (
                              <Badge variant="secondary" className="bg-purple-50 text-purple-700 border-purple-200">
                                <Flag className="h-3 w-3 mr-1" />
                                {milestones.filter(m => m.teamId === team.teamId && m.status === 'active').length} goals
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-brand-secondary" />
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Productivity</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500"
                              style={{ width: `${team.productivity}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{team.productivity}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Quality</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-500"
                              style={{ width: `${team.quality}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{team.quality}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Velocity</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-orange-500"
                              style={{ width: `${team.velocity}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{team.velocity}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Satisfaction</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-purple-500"
                              style={{ width: `${team.satisfaction}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{team.satisfaction}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Comparative Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Team Comparison</CardTitle>
              <CardDescription>Side-by-side performance comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={teamPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="teamName" stroke="#64748b" angle={-45} textAnchor="end" height={100} />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="productivity" fill="#3b82f6" name="Productivity" />
                  <Bar dataKey="quality" fill="#10b981" name="Quality" />
                  <Bar dataKey="velocity" fill="#f59e0b" name="Velocity" />
                  <Bar dataKey="satisfaction" fill="#8b5cf6" name="Satisfaction" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {achievements.map((achievement) => (
              <Card key={achievement.id} className={`border-l-4 ${getImpactColor(achievement.impact)}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Award className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{achievement.title}</h3>
                          <Badge variant="outline" className={getImpactColor(achievement.impact)}>
                            {achievement.impact} impact
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {achievement.teamName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {achievement.date.toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1 font-medium text-green-600">
                            <TrendingUp className="h-3 w-3" />
                            {achievement.metrics}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Issues & Gaps Tab */}
        <TabsContent value="issues" className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {issues.map((issue) => (
              <Card key={issue.id} className={`border-l-4 ${getSeverityColor(issue.severity)}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`p-2 rounded-lg ${issue.severity === 'critical' ? 'bg-red-100' : issue.severity === 'high' ? 'bg-orange-100' : 'bg-yellow-100'}`}>
                        <AlertTriangle className={`h-5 w-5 ${issue.severity === 'critical' ? 'text-red-600' : issue.severity === 'high' ? 'text-orange-600' : 'text-yellow-600'}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-semibold text-lg">{issue.title}</h3>
                          <Badge variant="outline" className={getSeverityColor(issue.severity)}>
                            {issue.severity}
                          </Badge>
                          <Badge variant="secondary" className="bg-muted">
                            {issue.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{issue.description}</p>
                        <div className="flex items-start gap-4 text-xs">
                          <div>
                            <span className="text-muted-foreground flex items-center gap-1 mb-1">
                              <Users className="h-3 w-3" />
                              Team:
                            </span>
                            <Badge variant="outline" className="text-xs">{issue.teamName}</Badge>
                          </div>
                          <div>
                            <span className="text-muted-foreground flex items-center gap-1 mb-1">
                              <Target className="h-3 w-3" />
                              Affected Areas:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {issue.affectedAreas.map((area, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs bg-muted">
                                  {area}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Issues Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Critical</p>
                    <p className="text-2xl font-bold">{issues.filter(i => i.severity === 'critical').length}</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-brand-error" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">High Priority</p>
                    <p className="text-2xl font-bold">{issues.filter(i => i.severity === 'high').length}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-brand-warning" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Performance</p>
                    <p className="text-2xl font-bold">{issues.filter(i => i.category === 'performance').length}</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-brand-primary" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Resource Issues</p>
                    <p className="text-2xl font-bold">{issues.filter(i => i.category === 'resource').length}</p>
                  </div>
                  <Users className="h-8 w-8 text-brand-secondary" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {recommendations.map((rec) => (
              <Card key={rec.id} className={`border-l-4 ${rec.priority === 'high' ? 'border-l-orange-500' : rec.priority === 'medium' ? 'border-l-blue-500' : 'border-l-slate-300'}`}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${rec.priority === 'high' ? 'bg-orange-100' : 'bg-blue-100'}`}>
                      <Zap className={`h-5 w-5 ${rec.priority === 'high' ? 'text-orange-600' : 'text-blue-600'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{rec.title}</h3>
                        <Badge variant={rec.priority === 'high' ? 'default' : 'secondary'} className={rec.priority === 'high' ? 'bg-orange-600' : ''}>
                          {rec.priority} priority
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">{rec.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2">
                          <div className="flex items-start gap-2">
                            <Target className="h-4 w-4 text-brand-success mt-0.5" />
                            <div>
                              <p className="text-xs font-medium text-foreground/80">Expected Impact</p>
                              <p className="text-sm text-muted-foreground">{rec.impact}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Clock className="h-4 w-4 text-brand-primary mt-0.5" />
                            <div>
                              <p className="text-xs font-medium text-foreground/80">Effort Required</p>
                              <p className="text-sm text-muted-foreground">{rec.effort}</p>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-start gap-2">
                            <Users className="h-4 w-4 text-brand-secondary mt-0.5" />
                            <div>
                              <p className="text-xs font-medium text-foreground/80">Affected Teams</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {rec.affectedTeams.map((team, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {team}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <ThumbsUp className="h-4 w-4 text-brand-success mt-0.5" />
                            <div>
                              <p className="text-xs font-medium text-foreground/80">Expected Outcome</p>
                              <p className="text-sm text-muted-foreground">{rec.expectedOutcome}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" variant="default">
                          Approve & Implement
                        </Button>
                        <Button size="sm" variant="outline">
                          Request More Info
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Milestone Dialog */}
      <Dialog open={isMilestoneDialogOpen} onOpenChange={setIsMilestoneDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add Performance Milestone</DialogTitle>
            <DialogDescription>Set team goals and track progress toward targets</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="milestone-title">Milestone Title</Label>
              <Input
                id="milestone-title"
                placeholder="Q2 Performance Target"
                value={newMilestone.title}
                onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="milestone-team">Team</Label>
              <Select 
                value={newMilestone.teamId} 
                onValueChange={(value) => setNewMilestone({ ...newMilestone, teamId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select team" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teams</SelectItem>
                  {teams.map(team => (
                    <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="milestone-metric">Metric</Label>
                <Select 
                  value={newMilestone.metric} 
                  onValueChange={(value: 'performance' | 'satisfaction' | 'productivity') => setNewMilestone({ ...newMilestone, metric: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="performance">Performance</SelectItem>
                    <SelectItem value="satisfaction">Satisfaction</SelectItem>
                    <SelectItem value="productivity">Productivity</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="milestone-target">Target Value (%)</Label>
                <Input
                  id="milestone-target"
                  type="number"
                  min="0"
                  max="100"
                  value={newMilestone.targetValue}
                  onChange={(e) => setNewMilestone({ ...newMilestone, targetValue: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="milestone-date">Target Date</Label>
              <Input
                id="milestone-date"
                type="date"
                value={newMilestone.targetDate?.toISOString().split('T')[0]}
                onChange={(e) => setNewMilestone({ ...newMilestone, targetDate: new Date(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="milestone-color">Color</Label>
              <div className="flex gap-3">
                <Input
                  id="milestone-color"
                  type="color"
                  value={newMilestone.color}
                  onChange={(e) => setNewMilestone({ ...newMilestone, color: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={newMilestone.color}
                  onChange={(e) => setNewMilestone({ ...newMilestone, color: e.target.value })}
                  placeholder="#3B82F6"
                  className="flex-1"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMilestoneDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddMilestone}>Add Milestone</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Team Drilldown Dialog */}
      <Dialog open={isDrilldownOpen} onOpenChange={setIsDrilldownOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div
                className="w-1 h-8 rounded"
                style={{ backgroundColor: selectedTeam?.color }}
              />
              {selectedTeam?.teamName} - Detailed Analysis
            </DialogTitle>
            <DialogDescription>
              Deep dive into team performance, achievements, and areas for improvement
            </DialogDescription>
          </DialogHeader>

          {selectedTeam && (
            <div className="space-y-6 py-4">
              {/* Performance Radar */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Performance Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={[
                      { metric: 'Productivity', value: selectedTeam.productivity },
                      { metric: 'Quality', value: selectedTeam.quality },
                      { metric: 'Velocity', value: selectedTeam.velocity },
                      { metric: 'Satisfaction', value: selectedTeam.satisfaction },
                      { metric: 'Innovation', value: 82 },
                      { metric: 'Collaboration', value: 88 },
                    ]}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="metric" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar name="Performance" dataKey="value" stroke={selectedTeam.color} fill={selectedTeam.color} fillOpacity={0.5} />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Team Achievements */}
              <div>
                <h3 className="font-semibold mb-3">Team Achievements</h3>
                <div className="space-y-2">
                  {achievements.filter(a => a.teamId === selectedTeam.teamId).map((achievement) => (
                    <div key={achievement.id} className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <p className="font-medium text-sm">{achievement.title}</p>
                      </div>
                      <p className="text-xs text-muted-foreground ml-6">{achievement.metrics}</p>
                    </div>
                  ))}
                  {achievements.filter(a => a.teamId === selectedTeam.teamId).length === 0 && (
                    <p className="text-sm text-muted-foreground">No achievements recorded this quarter</p>
                  )}
                </div>
              </div>

              {/* Team Issues */}
              <div>
                <h3 className="font-semibold mb-3">Active Issues</h3>
                <div className="space-y-2">
                  {issues.filter(i => i.teamId === selectedTeam.teamId).map((issue) => (
                    <div key={issue.id} className={`p-3 border rounded-lg ${getSeverityColor(issue.severity)}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="h-4 w-4" />
                        <p className="font-medium text-sm">{issue.title}</p>
                        <Badge variant="outline" className="ml-auto text-xs">
                          {issue.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground ml-6">{issue.description}</p>
                    </div>
                  ))}
                  {issues.filter(i => i.teamId === selectedTeam.teamId).length === 0 && (
                    <p className="text-sm text-green-600 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      No active issues - Great work!
                    </p>
                  )}
                </div>
              </div>

              {/* Team Milestones */}
              <div>
                <h3 className="font-semibold mb-3">Team Milestones</h3>
                <div className="space-y-2">
                  {milestones.filter(m => m.teamId === selectedTeam.teamId).map((milestone) => (
                    <div key={milestone.id} className="p-3 border rounded-lg" style={{ borderColor: milestone.color + '40' }}>
                      <div className="flex items-center gap-2">
                        <Flag className="h-4 w-4" style={{ color: milestone.color }} />
                        <p className="font-medium text-sm flex-1">{milestone.title}</p>
                        <Badge variant={milestone.status === 'achieved' ? 'default' : 'secondary'}>
                          {milestone.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground ml-6 mt-1">
                        Target: {milestone.targetValue}% by {milestone.targetDate.toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                  {milestones.filter(m => m.teamId === selectedTeam.teamId).length === 0 && (
                    <p className="text-sm text-muted-foreground">No team-specific milestones set</p>
                  )}
                </div>
              </div>

              {/* Key Metrics — derived from store */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Team Size</p>
                    <p className="text-2xl font-bold">{drilldownMetrics.teamSize || '—'}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Utilization</p>
                    <p className="text-2xl font-bold">{drilldownMetrics.utilization > 0 ? `${drilldownMetrics.utilization}%` : '—'}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Projects</p>
                    <p className="text-2xl font-bold">{drilldownMetrics.projectCount || '—'}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Capacity</p>
                    <p className="text-2xl font-bold">{drilldownMetrics.utilization > 0 ? `${drilldownMetrics.capacity}%` : '—'}</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
