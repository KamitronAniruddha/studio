
'use server';

/**
 * @fileOverview A personalized study recommendation AI agent.
 *
 * - getPersonalizedStudyRecommendations - A function that provides personalized study recommendations.
 * - PersonalizedStudyRecommendationsInput - The input type for the getPersonalizedStudyRecommendations function.
 * - PersonalizedStudyRecommendationsOutput - The return type for the getPersonalizedStudyRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedStudyRecommendationsInputSchema = z.object({
  exam: z.string().describe('The exam the student is preparing for (e.g., NEET, JEE).'),
  progressJson: z.string().describe('A JSON string representing the student\'s progress data. It is an object where keys are subject names, and each subject has an object of chapters as keys. Each chapter object contains `completed` (boolean), `questions` (number), and `confidence` (number) data.'),
});

type PersonalizedStudyRecommendationsInput = z.infer<typeof PersonalizedStudyRecommendationsInputSchema>;

const PersonalizedStudyRecommendationsOutputSchema = z.object({
  recommendations: z.string().describe('Personalized study recommendations based on the user provided data.'),
});

type PersonalizedStudyRecommendationsOutput = z.infer<typeof PersonalizedStudyRecommendationsOutputSchema>;

export async function getPersonalizedStudyRecommendations(
  input: PersonalizedStudyRecommendationsInput
): Promise<PersonalizedStudyRecommendationsOutput> {
  return personalizedStudyRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedStudyRecommendationsPrompt',
  input: {schema: PersonalizedStudyRecommendationsInputSchema},
  output: {schema: PersonalizedStudyRecommendationsOutputSchema},
  prompt: `You are an expert exam preparation coach for students in India. A student is preparing for the {{exam}} exam. Analyze the student's progress data, provided as a JSON string, to provide personalized study recommendations.

  Here is the student's data:
  {{{progressJson}}}

  Based on this data, provide specific, actionable, and encouraging study recommendations. Help the student identify their weak areas (low completion, low confidence, few questions practiced) and suggest a plan to improve. Structure your output in clear, readable markdown.
`,
});

const personalizedStudyRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedStudyRecommendationsFlow',
    inputSchema: PersonalizedStudyRecommendationsInputSchema,
    outputSchema: PersonalizedStudyRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
