import { appStore, type Build } from '../appStore';
import { mockApiCall } from './config';
import type { ApiResult } from './types';

export async function getBuilds(): Promise<ApiResult<Build[]>> {
  return mockApiCall(() => appStore.builds);
}

export async function deleteBuild(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteBuild(id);
    if (!result) throw new Error(`Build ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<{
  successRate: number; failureRate: number; avgBuildTime: number; todayBuilds: number;
  totalBuilds: number; failedBuilds: number; deploymentFrequency: number; changeFailureRate: number;
}>> {
  return mockApiCall(() => {
    const blds = appStore.builds;
    const successCount = blds.filter(b => b.status === 'Success').length;
    const successRate = Math.round((successCount / (blds.length || 1)) * 100);
    return {
      successRate,
      failureRate: 100 - successRate,
      avgBuildTime: Math.round(blds.reduce((a, b) => a + b.duration, 0) / (blds.length || 1)),
      todayBuilds: blds.filter(b => new Date(b.startTime).toDateString() === new Date().toDateString()).length,
      totalBuilds: blds.length,
      failedBuilds: blds.filter(b => b.status === 'Failed').length,
      deploymentFrequency: 12,
      changeFailureRate: 6,
    };
  });
}
