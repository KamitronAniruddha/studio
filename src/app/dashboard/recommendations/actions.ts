
'use server';

import { getPersonalizedStudyRecommendations } from '@/ai/flows/personalized-study-recommendations';
import type { ProgressState } from '@/contexts/progress-context';

export async function generateRecommendationsAction(
  progress: ProgressState,
  exam: string,
): Promise<{ recommendations?: string; error?: string }> {
  try {
    const input = {
      exam,
      progressJson: JSON.stringify(progress, null, 2),
    };

    const result = await getPersonalizedStudyRecommendations(input);
    return { recommendations: result.recommendations };
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return { error: 'Failed to generate recommendations. Please try again later.' };
  }
}
