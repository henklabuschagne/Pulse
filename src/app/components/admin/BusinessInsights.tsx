import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  ArrowRight,
  Target,
  Zap,
  Users,
  Activity,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  DollarSign,
  ThumbsUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Network,
  GitBranch,
  Workflow
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Sankey,
  ComposedChart,
  Area
} from 'recharts';

import { useAppStore } from '@/app/hooks/useAppStore';

interface CrossTeamInsight {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: 'bottleneck' | 'correlation' | 'cascade' | 'opportunity';
  teamsAffected: string[];
  rootCause: string;
  impact: string;
  recommendation: string;
  metrics: {
    current: number;
    target: number;
    trend: 'up' | 'down' | 'stable';
  };
}

interface TeamDependency {
  from: string;
  to: string;
  impact: 'high' | 'medium' | 'low';
  metric: string;
  correlation: number; // -1 to 1
}

interface PredictiveInsight {
  id: string;
  prediction: string;
  confidence: number;
  timeframe: string;
  basedOn: string[];
  preventativeActions: string[];
  expectedImpact: string;
}

export function BusinessInsights() {
  const [selectedInsightType, setSelectedInsightType] = useState<string>('all');
  const { reads } = useAppStore('preferences');
  const fc = reads.formatCurrency;

  // Cross-team correlation data
  const teamCorrelations = [
    { from: 'Marketing', to: 'Sales', impact: 'high', metric: 'Lead Quality → Conversion Rate', correlation: 0.87 },
    { from: 'Sales', to: 'Implementation', impact: 'high', metric: 'Deal Volume → Onboarding Capacity', correlation: 0.92 },
    { from: 'Implementation', to: 'Support', impact: 'high', metric: 'Implementation Quality → Ticket Volume', correlation: -0.78 },
    { from: 'Support', to: 'Client Services', impact: 'high', metric: 'Resolution Time → Satisfaction', correlation: -0.85 },
    { from: 'Product', to: 'Quality', impact: 'high', metric: 'Feature Velocity → Bug Rate', correlation: 0.73 },
    { from: 'Quality', to: 'Support', impact: 'medium', metric: 'Bug Escapes → Support Tickets', correlation: 0.81 },
    { from: 'Client Services', to: 'Sales', impact: 'medium', metric: 'CSAT → Referrals & Upsells', correlation: 0.79 },
    { from: 'Marketing', to: 'Business Dev', impact: 'medium', metric: 'Brand Awareness → Partnership Interest', correlation: 0.68 },
    { from: 'Product', to: 'Sales', impact: 'medium', metric: 'Feature Delivery → Deal Closure', correlation: 0.71 },
    { from: 'Business Dev', to: 'Implementation', impact: 'low', metric: 'Partnerships → Integration Work', correlation: 0.54 },
  ];

  // Key business insights with cross-team analysis
  const crossTeamInsights: CrossTeamInsight[] = [
    {
      id: 'I1',
      title: 'Marketing Decline Creating Sales Pipeline Shortage',
      description: 'Marketing lead generation down 23% is directly impacting Sales pipeline. Sales team spending 40% more time on prospecting instead of closing deals.',
      severity: 'critical',
      type: 'cascade',
      teamsAffected: ['Marketing', 'Sales', 'Business Dev'],
      rootCause: 'Marketing campaign underperformance + content production delays + reduced ad spend ROI',
      impact: `Sales pipeline decreased by 31%, projected revenue miss of ${fc(800000, { compact: true })} this quarter. Sales team efficiency down 18%.`,
      recommendation: 'Immediate marketing strategy pivot + temporary SDR hiring to support sales + Business Dev to accelerate partnership-driven leads',
      metrics: { current: 73, target: 85, trend: 'down' }
    },
    {
      id: 'I2',
      title: 'Product Capacity Crisis Affecting Multiple Teams',
      description: 'Product team at 140% capacity creating delays that cascade across Sales, Implementation, and Support.',
      severity: 'critical',
      type: 'bottleneck',
      teamsAffected: ['Product', 'Sales', 'Implementation', 'Support', 'Quality'],
      rootCause: 'Understaffing (8 engineers vs 11 needed) + 35% increase in technical debt + unrealistic roadmap commitments',
      impact: '8 critical features delayed (Sales losing deals), Implementation missing custom requirements, Support facing product limitation complaints. Quality team blocked on fixes.',
      recommendation: 'Hire 3 engineers immediately + allocate 20% capacity to tech debt + Sales to adjust expectations + defer 4 non-critical features',
      metrics: { current: 78, target: 85, trend: 'down' }
    },
    {
      id: 'I3',
      title: 'Implementation Success Driving Client Satisfaction',
      description: 'Implementation team\'s 100% success rate and early deliveries creating exceptional client experiences.',
      severity: 'low',
      type: 'opportunity',
      teamsAffected: ['Implementation', 'Client Services', 'Sales', 'Support'],
      rootCause: 'Improved processes + experienced team + realistic scoping by Sales',
      impact: 'Client Services seeing 91% CSAT, Support tickets down 28% for new clients, Sales getting 3.2x more referrals from recent implementations.',
      recommendation: 'Document Implementation best practices for company-wide adoption + consider expanding team to handle more volume + Sales to highlight implementation excellence in demos',
      metrics: { current: 100, target: 95, trend: 'up' }
    },
    {
      id: 'I4',
      title: 'Quality-Support Correlation Shows Prevention Opportunity',
      description: 'Strong correlation (0.81) between bugs escaping Quality and Support ticket volume indicates prevention opportunity.',
      severity: 'medium',
      type: 'correlation',
      teamsAffected: ['Quality', 'Support', 'Product'],
      rootCause: 'Quality team catching 98% of bugs but the 2% that escape create 40% of critical support tickets',
      impact: 'Support spending 31 hours/week on preventable product issues. Client frustration on known issues.',
      recommendation: 'Implement automated regression testing + Quality team to focus on high-risk areas + Product to slow release cycle by 1 week for additional testing',
      metrics: { current: 85, target: 92, trend: 'stable' }
    },
    {
      id: 'I5',
      title: 'Sales-Implementation Handoff Gap',
      description: 'Disconnect between what Sales promises and what Implementation can deliver causing friction.',
      severity: 'high',
      type: 'bottleneck',
      teamsAffected: ['Sales', 'Implementation', 'Client Services'],
      rootCause: 'Sales team not involving Implementation in scoping calls + unrealistic timelines + feature promises not aligned with Product roadmap',
      impact: '23% of implementations require scope renegotiation, delaying go-live by avg 12 days. Client Services fielding complaints.',
      recommendation: `Mandatory Implementation participation in sales calls for deals >${fc(50000, { compact: true, decimals: 0 })} + Sales playbook update with realistic timelines + weekly Sales-Implementation sync`,
      metrics: { current: 77, target: 90, trend: 'down' }
    },
    {
      id: 'I6',
      title: 'Client Services Excellence Creating Revenue Multiplier',
      description: 'Client Services\' 91% CSAT driving significant upsell and referral revenue.',
      severity: 'low',
      type: 'opportunity',
      teamsAffected: ['Client Services', 'Sales', 'Marketing'],
      rootCause: 'Proactive client engagement + quarterly business reviews + personalized success plans',
      impact: `Generated ${fc(420000, { compact: true })} in upsell revenue + 18 qualified referrals (12 closed) + 94% renewal rate.`,
      recommendation: 'Expand Client Services team by 2 to cover more accounts + Marketing to create case studies + Sales to systematize referral program',
      metrics: { current: 91, target: 88, trend: 'up' }
    },
    {
      id: 'I7',
      title: 'Support Response Time Gains at Risk',
      description: 'Support achieved 57% improvement in response time, but product issues threaten to reverse gains.',
      severity: 'medium',
      type: 'cascade',
      teamsAffected: ['Support', 'Product', 'Quality'],
      rootCause: 'Support process optimization enabled fast responses, but increasing product-related tickets (up 34%) overwhelming team',
      impact: 'Response time trending back up (1.8hrs → 2.4hrs). Team morale at risk. Customer complaints increasing.',
      recommendation: 'Product team to prioritize top 5 bug fixes + Support to implement tier-2 escalation for product issues + Quality to validate fixes faster',
      metrics: { current: 87, target: 90, trend: 'down' }
    },
    {
      id: 'I8',
      title: 'Business Dev-Sales Synergy Untapped',
      description: 'Business Dev partnerships creating leads but Sales not following up effectively.',
      severity: 'medium',
      type: 'opportunity',
      teamsAffected: ['Business Dev', 'Sales', 'Marketing'],
      rootCause: 'No formal handoff process between Business Dev and Sales + Sales prioritizing direct leads over partnership leads',
      impact: 'Partner-generated leads have 3.4x higher close rate but 62% are not being worked. Losing partnership credibility.',
      recommendation: 'Create dedicated partner channel in CRM + Sales to assign partner lead specialist + Business Dev to provide lead context + Marketing to create partner co-marketing materials',
      metrics: { current: 80, target: 88, trend: 'stable' }
    }
  ];

  // Predictive insights based on current trends
  const predictiveInsights: PredictiveInsight[] = [
    {
      id: 'P1',
      prediction: `Sales will miss Q1 target by ${fc(800000, { compact: true })}-${fc(1200000, { compact: true })} if marketing lead generation continues current trend`,
      confidence: 89,
      timeframe: 'Next 35 days (end of Q1)',
      basedOn: ['Marketing lead gen down 23%', 'Sales pipeline velocity decreased 31%', 'Avg deal cycle increased 8 days'],
      preventativeActions: [
        `Emergency marketing budget increase of ${fc(40000, { compact: true, decimals: 0 })} for proven channels`,
        'Hire 2 temporary SDRs for outbound prospecting',
        'Business Dev to fast-track 3 partnership announcements for lead gen',
        'Sales to focus on accelerating existing pipeline vs new prospecting'
      ],
      expectedImpact: `Could recover ${fc(400000, { compact: true })}-${fc(600000, { compact: true })} of projected shortfall`
    },
    {
      id: 'P2',
      prediction: 'Product team burnout will lead to 2-3 departures in next 60 days without intervention',
      confidence: 76,
      timeframe: 'Next 60-90 days',
      basedOn: ['Team at 140% capacity for 8 weeks', 'Velocity declining despite overtime', '2 team members expressed concerns in 1-on-1s'],
      preventativeActions: [
        'Immediate hiring of 3 engineers (start with contractors if needed)',
        'Defer 4 non-critical roadmap items',
        'Institute mandatory no-meeting Fridays',
        'Provide team appreciation bonuses',
        'Management to publicly acknowledge unsustainable pace'
      ],
      expectedImpact: 'Reduce attrition risk from 76% to <30%, improve morale and productivity'
    },
    {
      id: 'P3',
      prediction: 'Implementation team will hit capacity constraint by mid-Q2, delaying new client onboarding',
      confidence: 82,
      timeframe: 'April-May 2026',
      basedOn: ['Sales pipeline suggests 12-15 new deals in Q2', 'Implementation can handle 8-10 concurrent projects', 'Team already at 85% capacity'],
      preventativeActions: [
        'Start hiring for 2 implementation engineers now (8-week ramp time)',
        `Develop self-service onboarding for smaller deals (<${fc(25000, { compact: true, decimals: 0 })})`,
        'Sales to spread deal closures throughout quarter vs end-of-quarter rush',
        'Create implementation partner network for overflow'
      ],
      expectedImpact: 'Maintain 100% success rate and avoid revenue recognition delays'
    },
    {
      id: 'P4',
      prediction: 'Client Services success will drive 25-30% increase in support volume as customer base grows',
      confidence: 71,
      timeframe: 'Q2-Q3 2026',
      basedOn: ['CSAT at 91% driving renewals and expansion', 'Sales closing 18% more deals', 'Customer base growing 6% monthly'],
      preventativeActions: [
        'Hire 2 support engineers in Q2',
        'Implement AI-powered ticket triage to improve efficiency',
        'Create comprehensive self-service knowledge base',
        'Product to prioritize customer-requested features that reduce support needs'
      ],
      expectedImpact: 'Maintain response time SLA and quality as volume grows'
    },
    {
      id: 'P5',
      prediction: 'Marketing campaign realignment will show results in Q2, recovering lead generation',
      confidence: 68,
      timeframe: 'Late Q1 into Q2 2026',
      basedOn: ['New content strategy approved', 'Channel optimization showing early signs', 'Partnerships creating co-marketing opportunities'],
      preventativeActions: [
        'Fully commit to content marketing shift (no second-guessing)',
        `Allocate ${fc(50000, { compact: true, decimals: 0 })} to test new channels based on initial data`,
        'Business Dev to finalize 2 co-marketing partnerships',
        'Sales to provide feedback on lead quality weekly'
      ],
      expectedImpact: 'Lead generation recovery to 90-95% of target by end of Q2'
    }
  ];

  // Team impact flow data (showing how metrics flow between teams)
  const teamFlowData = [
    { stage: 'Marketing Leads', value: 127, team: 'Marketing', quality: 68 },
    { stage: 'Sales Qualified', value: 87, team: 'Sales', quality: 82 },
    { stage: 'Deals Closed', value: 34, team: 'Sales', quality: 91 },
    { stage: 'Implementations', value: 32, team: 'Implementation', quality: 97 },
    { stage: 'Active Clients', value: 31, team: 'Client Services', quality: 91 },
    { stage: 'Support Tickets', value: 143, team: 'Support', quality: 84 },
  ];

  // Correlation matrix data
  const correlationData = [
    { metric: 'Lead Quality', marketing: 95, sales: 87, implementation: 45, support: 38, client: 52 },
    { metric: 'Sales Velocity', marketing: 81, sales: 92, implementation: 67, support: 23, client: 71 },
    { metric: 'Impl. Success', marketing: 34, sales: 78, implementation: 98, support: 82, client: 91 },
    { metric: 'Support Load', marketing: 12, sales: 43, implementation: 78, support: 96, client: 67 },
    { metric: 'Client CSAT', marketing: 28, sales: 61, implementation: 89, support: 94, client: 97 },
  ];

  // Business health radar data
  const businessHealthData = [
    { category: 'Revenue Generation', value: 84, fullMark: 100 },
    { category: 'Customer Success', value: 91, fullMark: 100 },
    { category: 'Product Delivery', value: 73, fullMark: 100 },
    { category: 'Operational Efficiency', value: 82, fullMark: 100 },
    { category: 'Team Health', value: 77, fullMark: 100 },
    { category: 'Market Position', value: 79, fullMark: 100 },
  ];

  // Cross-team metric trends
  const metricTrendData = [
    { week: 'W1', leadGen: 145, conversion: 68, implementations: 8, csat: 89, supportLoad: 52 },
    { week: 'W2', leadGen: 138, conversion: 71, implementations: 7, csat: 90, supportLoad: 48 },
    { week: 'W3', leadGen: 131, conversion: 69, implementations: 9, csat: 91, supportLoad: 51 },
    { week: 'W4', leadGen: 127, conversion: 67, implementations: 8, csat: 91, supportLoad: 49 },
    { week: 'W5', leadGen: 119, conversion: 64, implementations: 6, csat: 92, supportLoad: 54 },
    { week: 'W6', leadGen: 112, conversion: 62, implementations: 7, csat: 91, supportLoad: 58 },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200 text-red-700';
      case 'high': return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      case 'low': return 'bg-green-50 border-green-200 text-green-700';
      default: return 'bg-muted border-border text-foreground/80';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bottleneck': return <AlertTriangle className="h-5 w-5" />;
      case 'correlation': return <Network className="h-5 w-5" />;
      case 'cascade': return <GitBranch className="h-5 w-5" />;
      case 'opportunity': return <Lightbulb className="h-5 w-5" />;
      default: return <Activity className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'bottleneck': return 'text-red-600 bg-red-50';
      case 'correlation': return 'text-brand-primary bg-brand-primary-light';
      case 'cascade': return 'text-brand-warning bg-brand-warning-light';
      case 'opportunity': return 'text-brand-success bg-brand-success-light';
      default: return 'text-foreground/80 bg-muted';
    }
  };

  const filteredInsights = selectedInsightType === 'all' 
    ? crossTeamInsights 
    : crossTeamInsights.filter(i => i.type === selectedInsightType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Business Intelligence & Cross-Team Insights</h1>
        <p className="text-muted-foreground">
          Understanding how teams impact each other, identifying root causes, and predicting future trends
        </p>
      </div>

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Critical Issues</p>
              <AlertTriangle className="h-5 w-5 text-brand-error" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{crossTeamInsights.filter(i => i.severity === 'critical').length}</p>
              <span className="text-sm text-muted-foreground mb-1">requiring action</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Affecting {new Set(crossTeamInsights.filter(i => i.severity === 'critical').flatMap(i => i.teamsAffected)).size} teams</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Bottlenecks</p>
              <Workflow className="h-5 w-5 text-brand-warning" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{crossTeamInsights.filter(i => i.type === 'bottleneck').length}</p>
              <span className="text-sm text-muted-foreground mb-1">identified</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Blocking multiple teams</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Opportunities</p>
              <Lightbulb className="h-5 w-5 text-brand-success" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{crossTeamInsights.filter(i => i.type === 'opportunity').length}</p>
              <span className="text-sm text-muted-foreground mb-1">to leverage</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">High-impact wins available</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Predictions</p>
              <Zap className="h-5 w-5 text-brand-secondary" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{predictiveInsights.length}</p>
              <span className="text-sm text-muted-foreground mb-1">forecasts</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Avg {Math.round(predictiveInsights.reduce((acc, p) => acc + p.confidence, 0) / predictiveInsights.length)}% confidence</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="insights" className="space-y-6">
        <TabsList>
          <TabsTrigger value="insights">Cross-Team Insights</TabsTrigger>
          <TabsTrigger value="dependencies">Team Dependencies</TabsTrigger>
          <TabsTrigger value="predictions">Predictive Analytics</TabsTrigger>
          <TabsTrigger value="metrics">Metric Correlations</TabsTrigger>
        </TabsList>

        {/* Cross-Team Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          {/* Filter Buttons */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={selectedInsightType === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedInsightType('all')}
            >
              All Insights
            </Button>
            <Button
              size="sm"
              variant={selectedInsightType === 'bottleneck' ? 'default' : 'outline'}
              onClick={() => setSelectedInsightType('bottleneck')}
            >
              <AlertTriangle className="h-4 w-4 mr-1" />
              Bottlenecks
            </Button>
            <Button
              size="sm"
              variant={selectedInsightType === 'cascade' ? 'default' : 'outline'}
              onClick={() => setSelectedInsightType('cascade')}
            >
              <GitBranch className="h-4 w-4 mr-1" />
              Cascade Effects
            </Button>
            <Button
              size="sm"
              variant={selectedInsightType === 'opportunity' ? 'default' : 'outline'}
              onClick={() => setSelectedInsightType('opportunity')}
            >
              <Lightbulb className="h-4 w-4 mr-1" />
              Opportunities
            </Button>
          </div>

          {/* Insights List */}
          <div className="space-y-4">
            {filteredInsights.map((insight) => (
              <Card key={insight.id} className={`border-l-4 ${getSeverityColor(insight.severity)}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`p-2 rounded-lg ${getTypeColor(insight.type)}`}>
                          {getTypeIcon(insight.type)}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{insight.title}</CardTitle>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {insight.severity.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="text-xs capitalize">
                              {insight.type}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <CardDescription className="text-base">
                        {insight.description}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {insight.metrics.trend === 'up' && <ArrowUpRight className="h-5 w-5 text-green-600" />}
                      {insight.metrics.trend === 'down' && <ArrowDownRight className="h-5 w-5 text-red-600" />}
                      <div className="text-right">
                        <div className="text-2xl font-bold">{insight.metrics.current}</div>
                        <div className="text-xs text-muted-foreground">vs {insight.metrics.target} target</div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Teams Affected */}
                  <div>
                    <p className="text-sm font-medium text-foreground/80 mb-2">Teams Affected:</p>
                    <div className="flex flex-wrap gap-2">
                      {insight.teamsAffected.map((team) => (
                        <Badge key={team} variant="secondary">{team}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Root Cause */}
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground/80 mb-1">Root Cause:</p>
                        <p className="text-sm text-muted-foreground">{insight.rootCause}</p>
                      </div>
                    </div>
                  </div>

                  {/* Impact */}
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Target className="h-5 w-5 text-orange-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-orange-700 mb-1">Business Impact:</p>
                        <p className="text-sm text-orange-600">{insight.impact}</p>
                      </div>
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-700 mb-1">Recommended Actions:</p>
                        <p className="text-sm text-blue-600">{insight.recommendation}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Team Dependencies Tab */}
        <TabsContent value="dependencies" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Team Correlation Network */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Team Dependency Map</CardTitle>
                <CardDescription>
                  How teams impact each other - correlation strength shows dependency level
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teamCorrelations.map((dep, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 flex-1">
                        <Badge variant="outline">{dep.from}</Badge>
                        <ArrowRight className="h-4 w-4 text-brand-secondary" />
                        <Badge variant="outline">{dep.to}</Badge>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">{dep.metric}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-muted rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              Math.abs(dep.correlation) > 0.8 ? 'bg-red-500' :
                              Math.abs(dep.correlation) > 0.6 ? 'bg-orange-500' :
                              'bg-yellow-500'
                            }`}
                            style={{ width: `${Math.abs(dep.correlation) * 100}%` }}
                          />
                        </div>
                        <Badge variant={dep.impact === 'high' ? 'destructive' : dep.impact === 'medium' ? 'default' : 'secondary'}>
                          {Math.abs(dep.correlation).toFixed(2)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Business Health Radar */}
            <Card>
              <CardHeader>
                <CardTitle>Overall Business Health</CardTitle>
                <CardDescription>Six key business dimensions</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={businessHealthData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="category" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b' }} />
                    <Radar name="Current Performance" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Customer Journey Flow */}
            <Card>
              <CardHeader>
                <CardTitle>Customer Journey Flow</CardTitle>
                <CardDescription>How customers flow through teams with quality scores</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={teamFlowData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="stage" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" />
                    <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="value" fill="#3b82f6" name="Volume" />
                    <Bar yAxisId="right" dataKey="quality" fill="#10b981" name="Quality Score" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Cross-Team Metric Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Cross-Team Metric Trends</CardTitle>
              <CardDescription>How key metrics across teams are trending together</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <ComposedChart data={metricTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="week" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="leadGen" fill="#ec4899" stroke="#ec4899" fillOpacity={0.3} name="Lead Generation (Marketing)" />
                  <Line type="monotone" dataKey="conversion" stroke="#06b6d4" strokeWidth={2} name="Conversion % (Sales)" />
                  <Line type="monotone" dataKey="implementations" stroke="#8b5cf6" strokeWidth={2} name="Implementations" />
                  <Line type="monotone" dataKey="csat" stroke="#10b981" strokeWidth={2} name="CSAT (Client Services)" />
                  <Line type="monotone" dataKey="supportLoad" stroke="#f59e0b" strokeWidth={2} name="Support Ticket Load" />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Predictive Analytics Tab */}
        <TabsContent value="predictions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Predictive Insights</CardTitle>
              <CardDescription>
                AI-driven predictions based on current trends and historical patterns
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="space-y-4">
            {predictiveInsights.map((prediction) => (
              <Card key={prediction.id} className="border-l-4 border-l-purple-500">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Zap className="h-5 w-5 text-purple-600" />
                        <CardTitle className="text-lg">{prediction.prediction}</CardTitle>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Confidence:</span>
                          <Badge variant="secondary">{prediction.confidence}%</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-brand-secondary" />
                          <span className="text-sm text-muted-foreground">{prediction.timeframe}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Based On */}
                  <div>
                    <p className="text-sm font-medium text-foreground/80 mb-2">Based On:</p>
                    <ul className="space-y-1">
                      {prediction.basedOn.map((factor, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-blue-600 mt-0.5" />
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Preventative Actions */}
                  <div className="bg-amber-50 p-4 rounded-lg">
                    <p className="text-sm font-medium text-amber-900 mb-3">Preventative Actions:</p>
                    <ul className="space-y-2">
                      {prediction.preventativeActions.map((action, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-amber-800">
                          <div className="flex items-center justify-center w-5 h-5 bg-amber-200 rounded-full text-xs font-medium mt-0.5">
                            {idx + 1}
                          </div>
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Expected Impact */}
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Target className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-700 mb-1">Expected Impact:</p>
                        <p className="text-sm text-green-600">{prediction.expectedImpact}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Metric Correlations Tab */}
        <TabsContent value="metrics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cross-Team Metric Correlation Matrix</CardTitle>
              <CardDescription>
                How key metrics in one team correlate with performance in other teams
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-medium text-foreground/80">Metric</th>
                      <th className="text-center p-3 font-medium text-foreground/80">Marketing</th>
                      <th className="text-center p-3 font-medium text-foreground/80">Sales</th>
                      <th className="text-center p-3 font-medium text-foreground/80">Implementation</th>
                      <th className="text-center p-3 font-medium text-foreground/80">Support</th>
                      <th className="text-center p-3 font-medium text-foreground/80">Client Services</th>
                    </tr>
                  </thead>
                  <tbody>
                    {correlationData.map((row, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="p-3 font-medium text-foreground/80">{row.metric}</td>
                        <td className="p-3 text-center">
                          <div
                            className={`inline-block px-3 py-1 rounded ${
                              row.marketing >= 80 ? 'bg-green-100 text-green-700' :
                              row.marketing >= 60 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}
                          >
                            {row.marketing}
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <div
                            className={`inline-block px-3 py-1 rounded ${
                              row.sales >= 80 ? 'bg-green-100 text-green-700' :
                              row.sales >= 60 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}
                          >
                            {row.sales}
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <div
                            className={`inline-block px-3 py-1 rounded ${
                              row.implementation >= 80 ? 'bg-green-100 text-green-700' :
                              row.implementation >= 60 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}
                          >
                            {row.implementation}
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <div
                            className={`inline-block px-3 py-1 rounded ${
                              row.support >= 80 ? 'bg-green-100 text-green-700' :
                              row.support >= 60 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}
                          >
                            {row.support}
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <div
                            className={`inline-block px-3 py-1 rounded ${
                              row.client >= 80 ? 'bg-green-100 text-green-700' :
                              row.client >= 60 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}
                          >
                            {row.client}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-100 rounded"></div>
                  <span className="text-muted-foreground">Strong Correlation (80+)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-100 rounded"></div>
                  <span className="text-muted-foreground">Moderate Correlation (60-79)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-100 rounded"></div>
                  <span className="text-muted-foreground">Weak Correlation (&lt;60)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key Findings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader>
                <CardTitle className="text-base">Strongest Positive Correlation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <TrendingUp className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="font-medium">Implementation Success → Client CSAT</p>
                    <p className="text-sm text-muted-foreground">Correlation: 0.89</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Successful implementations drive client satisfaction more than any other factor. 
                  Every 1% improvement in implementation success correlates with 0.89% CSAT increase.
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500">
              <CardHeader>
                <CardTitle className="text-base">Strongest Negative Correlation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <TrendingDown className="h-8 w-8 text-red-600" />
                  <div>
                    <p className="font-medium">Support Response Time → Client CSAT</p>
                    <p className="text-sm text-muted-foreground">Correlation: -0.85</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Slower support response times directly decrease client satisfaction. 
                  Every 1-hour increase in response time correlates with 2.3% CSAT decrease.
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle className="text-base">Hidden Opportunity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <Lightbulb className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="font-medium">Client CSAT → Sales Referrals</p>
                    <p className="text-sm text-muted-foreground">Correlation: 0.79</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  High client satisfaction generates qualified referrals with 3.4x higher close rates. 
                  Current referral program is underutilized - opportunity for 25-30 additional deals/year.
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500">
              <CardHeader>
                <CardTitle className="text-base">Risk Factor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                  <div>
                    <p className="font-medium">Product Velocity → Quality Issues</p>
                    <p className="text-sm text-muted-foreground">Correlation: 0.73</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Faster feature delivery increases bugs and support load. Current 140% capacity 
                  is unsustainable - expect 35-40% increase in critical bugs if pace continues.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}