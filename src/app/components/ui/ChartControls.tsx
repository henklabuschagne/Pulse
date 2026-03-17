import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { BarChart3, LineChart as LineChartIcon, AreaChart as AreaChartIcon } from 'lucide-react';

export type ChartType = 'line' | 'area' | 'bar';
export type TimeRange = '6M' | '12M' | '2Y' | '5Y';

interface ChartControlsProps {
  chartType?: ChartType;
  onChartTypeChange?: (type: ChartType) => void;
  timeRange?: TimeRange;
  onTimeRangeChange?: (range: TimeRange) => void;
  /** Restrict available chart types (defaults to all three) */
  chartTypes?: ChartType[];
}

const chartTypeLabels: Record<ChartType, { label: string; Icon: typeof LineChartIcon }> = {
  line: { label: 'Line Chart', Icon: LineChartIcon },
  area: { label: 'Area Chart', Icon: AreaChartIcon },
  bar: { label: 'Bar Chart', Icon: BarChart3 },
};

const timeRangeLabels: Record<TimeRange, string> = {
  '6M': '6 Months',
  '12M': '12 Months',
  '2Y': '2 Years',
  '5Y': '5 Years',
};

export function ChartControls({
  chartType,
  onChartTypeChange,
  timeRange,
  onTimeRangeChange,
  chartTypes = ['line', 'area', 'bar'],
}: ChartControlsProps) {
  return (
    <div className="flex items-center gap-2">
      {timeRange !== undefined && onTimeRangeChange && (
        <div className="flex items-center rounded-md bg-muted p-0.5">
          {(['6M', '12M', '2Y', '5Y'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => onTimeRangeChange(range)}
              className={`px-2.5 py-1 rounded-sm text-xs font-medium transition-all ${
                timeRange === range
                  ? 'bg-white text-brand-main shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      )}
      {chartType !== undefined && onChartTypeChange && (
        <Select value={chartType} onValueChange={(v) => onChartTypeChange(v as ChartType)}>
          <SelectTrigger className="w-[140px] h-8">
            <SelectValue placeholder="Chart Type" />
          </SelectTrigger>
          <SelectContent>
            {chartTypes.map((type) => {
              const { label, Icon } = chartTypeLabels[type];
              return (
                <SelectItem key={type} value={type}>
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}

/**
 * Generate mock time-series data points based on a time range.
 * Useful for dashboards that need to show different data densities.
 */
export function getTimeRangeMonths(range: TimeRange): string[] {
  const allMonths = [
    'Jan 22', 'Feb 22', 'Mar 22', 'Apr 22', 'May 22', 'Jun 22',
    'Jul 22', 'Aug 22', 'Sep 22', 'Oct 22', 'Nov 22', 'Dec 22',
    'Jan 23', 'Feb 23', 'Mar 23', 'Apr 23', 'May 23', 'Jun 23',
    'Jul 23', 'Aug 23', 'Sep 23', 'Oct 23', 'Nov 23', 'Dec 23',
    'Jan 24', 'Feb 24', 'Mar 24', 'Apr 24', 'May 24', 'Jun 24',
    'Jul 24', 'Aug 24', 'Sep 24', 'Oct 24', 'Nov 24', 'Dec 24',
    'Jan 25', 'Feb 25', 'Mar 25', 'Apr 25', 'May 25', 'Jun 25',
    'Jul 25', 'Aug 25', 'Sep 25', 'Oct 25', 'Nov 25', 'Dec 25',
    'Jan 26', 'Feb 26', 'Mar 26',
  ];
  const counts: Record<TimeRange, number> = { '6M': 6, '12M': 12, '2Y': 24, '5Y': 51 };
  return allMonths.slice(-counts[range]);
}

/**
 * Seed-based pseudo-random number generator for consistent mock data across renders.
 */
export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
