import { appStore, type QualityScore, type QualityRecommendation } from '../appStore';
import { mockApiCall } from './config';
import type { ApiResult } from './types';

export async function getScores(): Promise<ApiResult<QualityScore[]>> {
  return mockApiCall(() => appStore.qualityScores);
}

export async function updateScore(id: string, data: Partial<QualityScore>): Promise<ApiResult<QualityScore>> {
  return mockApiCall(() => {
    const result = appStore.updateQualityScore(id, data);
    if (!result) throw new Error(`Quality score ${id} not found`);
    return result;
  });
}

export async function getRecommendations(): Promise<ApiResult<QualityRecommendation[]>> {
  return mockApiCall(() => appStore.qualityRecommendations);
}

export async function createRecommendation(data: Omit<QualityRecommendation, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResult<QualityRecommendation>> {
  return mockApiCall(() => appStore.createQualityRecommendation(data));
}

export async function updateRecommendation(id: string, data: Partial<QualityRecommendation>): Promise<ApiResult<QualityRecommendation>> {
  return mockApiCall(() => {
    const result = appStore.updateQualityRecommendation(id, data);
    if (!result) throw new Error(`Recommendation ${id} not found`);
    return result;
  });
}

export async function deleteRecommendation(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteQualityRecommendation(id);
    if (!result) throw new Error(`Recommendation ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<{
  overallScore: number; totalIssues: number; criticalIssues: number;
  improvingMetrics: number; decliningMetrics: number; stableMetrics: number;
}>> {
  return mockApiCall(() => {
    const scores = appStore.qualityScores;
    return {
      overallScore: Math.round(scores.reduce((a, s) => a + s.score, 0) / (scores.length || 1)),
      totalIssues: scores.reduce((a, s) => a + s.issues, 0),
      criticalIssues: scores.reduce((a, s) => a + s.criticalIssues, 0),
      improvingMetrics: scores.filter(s => s.trend === 'Improving').length,
      decliningMetrics: scores.filter(s => s.trend === 'Declining').length,
      stableMetrics: scores.filter(s => s.trend === 'Stable').length,
    };
  });
}
