import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Progress } from '@/app/components/ui/progress';
import { 
  Flag, 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Lightbulb,
  ArrowRight,
  Calendar,
  Zap,
  BarChart3,
  Users,
  Clock
} from 'lucide-react';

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

interface TeamMetrics {
  performance: number;
  satisfaction: number;
  productivity: number;
}

interface Insight {
  id: string;
  type: 'strength' | 'gap' | 'recommendation' | 'quick-win';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  actionable: boolean;
  steps?: string[];
}

interface TeamGoalsWidgetProps {
  teamId: string;
  teamName: string;
  teamColor: string;
  currentMetrics: TeamMetrics;
  milestones?: Milestone[];
}

export function TeamGoalsWidget({ teamId, teamName, teamColor, currentMetrics, milestones = [] }: TeamGoalsWidgetProps) {
  // Filter milestones for this team (team-specific + all teams)
  const teamMilestones = milestones.filter(m => m.teamId === teamId || m.teamId === 'all');

  // Generate AI-powered insights based on goals and current performance
  const generateInsights = (milestone: Milestone): Insight[] => {
    const currentValue = currentMetrics[milestone.metric];
    const gap = milestone.targetValue - currentValue;
    const daysUntilTarget = Math.ceil((milestone.targetDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    const weeklyImprovement = gap / (daysUntilTarget / 7);

    const insights: Insight[] = [];

    // Gap Analysis
    if (gap > 0) {
      insights.push({
        id: `${milestone.id}-gap`,
        type: 'gap',
        title: `${gap.toFixed(1)}% Gap to Target`,
        description: `You need to improve ${milestone.metric} by ${gap.toFixed(1)} percentage points to reach your goal of ${milestone.targetValue}% by ${milestone.targetDate.toLocaleDateString()}.`,
        impact: gap > 10 ? 'high' : gap > 5 ? 'medium' : 'low',
        actionable: true
      });

      // Timeline Recommendations
      if (daysUntilTarget > 0) {
        insights.push({
          id: `${milestone.id}-timeline`,
          type: 'recommendation',
          title: 'Required Weekly Improvement',
          description: `To hit your target on time, focus on improving ${milestone.metric} by approximately ${weeklyImprovement.toFixed(2)}% each week.`,
          impact: 'high',
          actionable: true,
          steps: [
            `Set weekly sub-goals of +${weeklyImprovement.toFixed(2)}% improvement`,
            'Monitor progress every Monday morning',
            'Adjust tactics mid-week if falling behind'
          ]
        });
      } else {
        insights.push({
          id: `${milestone.id}-urgent`,
          type: 'gap',
          title: 'Urgent: Target Date Passed',
          description: 'This milestone target date has passed. Consider revising the timeline or increasing effort.',
          impact: 'high',
          actionable: true
        });
      }
    } else {
      insights.push({
        id: `${milestone.id}-achieved`,
        type: 'strength',
        title: 'Goal Achieved! 🎉',
        description: `Excellent work! You've reached ${currentValue}%, exceeding your target of ${milestone.targetValue}%.`,
        impact: 'high',
        actionable: false
      });
    }

    // Metric-specific recommendations
    if (milestone.metric === 'performance' && gap > 0) {
      insights.push({
        id: `${milestone.id}-perf-rec`,
        type: 'recommendation',
        title: 'Performance Improvement Strategy',
        description: 'Focus on these high-impact areas to boost overall performance',
        impact: 'high',
        actionable: true,
        steps: [
          'Review and optimize current workflows for bottlenecks',
          'Implement daily standups to improve team coordination',
          'Focus on completing high-priority items first',
          'Reduce context switching between projects',
          'Set clear success metrics for each initiative'
        ]
      });

      insights.push({
        id: `${milestone.id}-quick-win`,
        type: 'quick-win',
        title: 'Quick Win: Process Optimization',
        description: 'Low-hanging fruit that can yield immediate results',
        impact: 'medium',
        actionable: true,
        steps: [
          'Automate repetitive manual tasks (potential 15-20% time savings)',
          'Eliminate unnecessary meetings (save 3-5 hours/week)',
          'Create templates for common deliverables'
        ]
      });
    }

    if (milestone.metric === 'satisfaction' && gap > 0) {
      insights.push({
        id: `${milestone.id}-sat-rec`,
        type: 'recommendation',
        title: 'Satisfaction Improvement Strategy',
        description: 'Actions to boost team and customer satisfaction',
        impact: 'high',
        actionable: true,
        steps: [
          'Conduct weekly pulse surveys to identify pain points',
          'Implement a recognition and rewards program',
          'Improve response times to customer inquiries',
          'Create a feedback loop with stakeholders',
          'Address top 3 complaints within 2 weeks'
        ]
      });

      insights.push({
        id: `${milestone.id}-sat-quick`,
        type: 'quick-win',
        title: 'Quick Win: Communication Enhancement',
        description: 'Simple changes that improve satisfaction immediately',
        impact: 'medium',
        actionable: true,
        steps: [
          'Send proactive status updates every Friday',
          'Acknowledge all requests within 2 hours',
          'Share wins and achievements in team meetings'
        ]
      });
    }

    if (milestone.metric === 'productivity' && gap > 0) {
      insights.push({
        id: `${milestone.id}-prod-rec`,
        type: 'recommendation',
        title: 'Productivity Boost Strategy',
        description: 'Systematic approach to increase team output',
        impact: 'high',
        actionable: true,
        steps: [
          'Block focus time: 2-hour uninterrupted work sessions',
          'Reduce meeting load by 30% (combine or eliminate)',
          'Use time-tracking to identify productivity drains',
          'Implement the 2-minute rule for quick tasks',
          'Batch similar tasks together for efficiency'
        ]
      });

      insights.push({
        id: `${milestone.id}-prod-quick`,
        type: 'quick-win',
        title: 'Quick Win: Focus Hours',
        description: 'Immediate productivity enhancement',
        impact: 'medium',
        actionable: true,
        steps: [
          'Designate 9-11am as "No Meeting Zone" daily',
          'Turn off notifications during focus hours',
          'Use Pomodoro technique (25min work, 5min break)'
        ]
      });
    }

    return insights;
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'strength': return CheckCircle2;
      case 'gap': return AlertTriangle;
      case 'recommendation': return Lightbulb;
      case 'quick-win': return Zap;
      default: return Target;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'strength': return 'text-green-600 bg-green-50 border-green-200';
      case 'gap': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'recommendation': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'quick-win': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-foreground/80 bg-muted border-border';
    }
  };

  const getProgressColor = (current: number, target: number) => {
    const percentage = (current / target) * 100;
    if (percentage >= 100) return 'bg-green-600';
    if (percentage >= 80) return 'bg-blue-600';
    if (percentage >= 60) return 'bg-yellow-600';
    return 'bg-orange-600';
  };

  if (teamMilestones.length === 0) {
    return (
      <Card className="border-l-4" style={{ borderColor: teamColor }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flag className="h-5 w-5" style={{ color: teamColor }} />
            Team Goals & Milestones
          </CardTitle>
          <CardDescription>No active goals set for {teamName}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">Your admin hasn't set any milestones yet.</p>
            <p className="text-xs mt-2">Goals will appear here once they're created.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {teamMilestones.map((milestone) => {
        const currentValue = currentMetrics[milestone.metric];
        const progressPercentage = Math.min((currentValue / milestone.targetValue) * 100, 100);
        const insights = generateInsights(milestone);
        const isAchieved = currentValue >= milestone.targetValue;
        const daysRemaining = Math.ceil((milestone.targetDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

        return (
          <Card key={milestone.id} className="border-l-4" style={{ borderColor: milestone.color }}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: milestone.color + '20' }}>
                    <Flag className="h-5 w-5" style={{ color: milestone.color }} />
                  </div>
                  <div>
                    <CardTitle className="flex items-center gap-2 mb-1">
                      {milestone.title}
                      {isAchieved && (
                        <Badge className="bg-green-600">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Achieved
                        </Badge>
                      )}
                      {milestone.teamId === 'all' && (
                        <Badge variant="outline" className="text-xs">
                          Company-wide Goal
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4 text-xs">
                      <span className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        Target: {milestone.targetValue}% {milestone.metric}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Due: {milestone.targetDate.toLocaleDateString()}
                      </span>
                      {daysRemaining > 0 && (
                        <span className="flex items-center gap-1 text-blue-600">
                          <Clock className="h-3 w-3" />
                          {daysRemaining} days left
                        </span>
                      )}
                    </CardDescription>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Progress Section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Current Progress</span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">{currentValue}%</span>
                    <span className="text-sm text-muted-foreground">/ {milestone.targetValue}%</span>
                  </div>
                </div>
                <div className="relative">
                  <Progress value={progressPercentage} className="h-3" />
                  <div 
                    className={`absolute top-0 left-0 h-3 rounded-full transition-all ${getProgressColor(currentValue, milestone.targetValue)}`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                {!isAchieved && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {(milestone.targetValue - currentValue).toFixed(1)} points to go
                  </p>
                )}
              </div>

              {/* AI Insights Section */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  <h4 className="text-sm font-semibold">AI-Powered Insights</h4>
                </div>
                
                <div className="space-y-3">
                  {insights.map((insight) => {
                    const Icon = getInsightIcon(insight.type);
                    return (
                      <div
                        key={insight.id}
                        className={`p-3 rounded-lg border ${getInsightColor(insight.type)}`}
                      >
                        <div className="flex items-start gap-2">
                          <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium text-sm">{insight.title}</p>
                              {insight.impact === 'high' && (
                                <Badge variant="secondary" className="text-xs bg-white/60">
                                  High Impact
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs mb-2 opacity-90">{insight.description}</p>
                            
                            {insight.steps && insight.steps.length > 0 && (
                              <div className="mt-2 space-y-1">
                                <p className="text-xs font-medium mb-1">Action Steps:</p>
                                <ul className="space-y-1">
                                  {insight.steps.map((step, idx) => (
                                    <li key={idx} className="text-xs flex items-start gap-2">
                                      <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                      <span>{step}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Stats */}
              {!isAchieved && (
                <div className="grid grid-cols-3 gap-3 pt-3 border-t">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">Gap</p>
                    <p className="text-lg font-bold text-orange-600">
                      {(milestone.targetValue - currentValue).toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">Weekly Target</p>
                    <p className="text-lg font-bold text-blue-600">
                      +{((milestone.targetValue - currentValue) / (daysRemaining / 7)).toFixed(2)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">Days Left</p>
                    <p className="text-lg font-bold text-purple-600">
                      {daysRemaining > 0 ? daysRemaining : 'Overdue'}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}

      {/* Overall Summary Card */}
      {teamMilestones.length > 1 && (
        <Card className="border-l-4" style={{ borderColor: teamColor }}>
          <CardHeader>
            <CardTitle className="text-base">Goals Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Total Goals</p>
                <p className="text-2xl font-bold">{teamMilestones.length}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Achieved</p>
                <p className="text-2xl font-bold text-green-600">
                  {teamMilestones.filter(m => currentMetrics[m.metric] >= m.targetValue).length}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">
                  {teamMilestones.filter(m => currentMetrics[m.metric] < m.targetValue).length}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Avg Progress</p>
                <p className="text-2xl font-bold text-purple-600">
                  {Math.round(
                    teamMilestones.reduce((acc, m) => 
                      acc + Math.min((currentMetrics[m.metric] / m.targetValue) * 100, 100), 0
                    ) / teamMilestones.length
                  )}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}