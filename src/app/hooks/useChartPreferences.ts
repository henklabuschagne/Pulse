import { useState, useCallback } from 'react';
import type { ChartType, TimeRange } from '@/app/components/ui/ChartControls';

const STORAGE_KEY = 'bipulse_chart_prefs';

/** Extended chart type that includes PulseDashboard's special types */
export type ExtendedChartType = ChartType | 'stacked-bar' | 'grouped-bar' | 'heatmap';

interface ChartPrefEntry {
  chartType?: string;
  timeRange?: string;
}

function loadAll(): Record<string, ChartPrefEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAll(prefs: Record<string, ChartPrefEntry>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // storage full – silently ignore
  }
}

/**
 * Persist chart-type and time-range preferences per chart.
 *
 * @param chartId   Unique identifier for the chart (e.g. "support-volume")
 * @param defaults  Default chartType and timeRange for this chart
 *
 * @example
 * const [chartType, setChartType, timeRange, setTimeRange] =
 *   useChartPreferences('support-volume', { chartType: 'line', timeRange: '6M' });
 */
export function useChartPreferences<
  CT extends string = ChartType,
  TR extends string = TimeRange,
>(
  chartId: string,
  defaults: { chartType?: CT; timeRange?: TR },
): [
  CT | undefined,
  (t: CT) => void,
  TR | undefined,
  (r: TR) => void,
] {
  // Initialise from localStorage (or fall back to defaults)
  const [chartType, _setChartType] = useState<CT | undefined>(() => {
    const all = loadAll();
    return (all[chartId]?.chartType as CT) ?? defaults.chartType;
  });

  const [timeRange, _setTimeRange] = useState<TR | undefined>(() => {
    const all = loadAll();
    return (all[chartId]?.timeRange as TR) ?? defaults.timeRange;
  });

  const setChartType = useCallback((t: CT) => {
    _setChartType(t);
    const all = loadAll();
    all[chartId] = { ...all[chartId], chartType: t as string };
    saveAll(all);
  }, [chartId]);

  const setTimeRange = useCallback((r: TR) => {
    _setTimeRange(r);
    const all = loadAll();
    all[chartId] = { ...all[chartId], timeRange: r as string };
    saveAll(all);
  }, [chartId]);

  return [chartType, setChartType, timeRange, setTimeRange];
}
