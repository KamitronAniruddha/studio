'use server';

import { getPersonalizedStudyRecommendations } from '@/ai/flows/personalized-study-recommendations';
import type { ProgressState } from '@/contexts/progress-context';

export async function generateRecommendationsAction(
  progress: ProgressState
): Promise<{ recommendations?: string; error?: string }> {
  try {
    const input = {
      physicsCompletion: Object.fromEntries(
        Object.entries(progress.physics).map(([chapter, data]) => [chapter, data.completed])
      ),
      physicalChemistryCompletion: Object.fromEntries(
        Object.entries(progress['physical-chemistry']).map(([chapter, data]) => [chapter, data.completed])
      ),
      organicChemistryCompletion: Object.fromEntries(
        Object.entries(progress['organic-chemistry']).map(([chapter, data]) => [chapter, data.completed])
      ),
      inorganicChemistryCompletion: Object.fromEntries(
        Object.entries(progress['inorganic-chemistry']).map(([chapter, data]) => [chapter, data.completed])
      ),
      biologyCompletion: Object.fromEntries(
        Object.entries(progress.biology).map(([chapter, data]) => [chapter, data.completed])
      ),
      physicsQuestionsAttempted: Object.fromEntries(
        Object.entries(progress.physics).map(([chapter, data]) => [chapter, data.questions])
      ),
      physicalChemistryQuestionsAttempted: Object.fromEntries(
        Object.entries(progress['physical-chemistry']).map(([chapter, data]) => [chapter, data.questions])
      ),
      organicChemistryQuestionsAttempted: Object.fromEntries(
        Object.entries(progress['organic-chemistry']).map(([chapter, data]) => [chapter, data.questions])
      ),
      inorganicChemistryQuestionsAttempted: Object.fromEntries(
        Object.entries(progress['inorganic-chemistry']).map(([chapter, data]) => [chapter, data.questions])
      ),
      biologyQuestionsAttempted: Object.fromEntries(
        Object.entries(progress.biology).map(([chapter, data]) => [chapter, data.questions])
      ),
    };

    const result = await getPersonalizedStudyRecommendations(input);
    return { recommendations: result.recommendations };
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return { error: 'Failed to generate recommendations. Please try again later.' };
  }
}
