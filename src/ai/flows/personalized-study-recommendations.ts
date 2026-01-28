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
  physicsCompletion: z.record(z.string(), z.boolean()).describe('A map of physics chapter names to completion status (true if completed, false otherwise).'),
  physicalChemistryCompletion: z.record(z.string(), z.boolean()).describe('A map of physical chemistry chapter names to completion status (true if completed, false otherwise).'),
  organicChemistryCompletion: z.record(z.string(), z.boolean()).describe('A map of organic chemistry chapter names to completion status (true if completed, false otherwise).'),
  inorganicChemistryCompletion: z.record(z.string(), z.boolean()).describe('A map of inorganic chemistry chapter names to completion status (true if completed, false otherwise).'),
  biologyCompletion: z.record(z.string(), z.boolean()).describe('A map of biology chapter names to completion status (true if completed, false otherwise).'),
  physicsQuestionsAttempted: z.record(z.string(), z.number()).describe('A map of physics chapter names to the number of questions attempted.'),
  physicalChemistryQuestionsAttempted: z.record(z.string(), z.number()).describe('A map of physical chemistry chapter names to the number of questions attempted.'),
  organicChemistryQuestionsAttempted: z.record(z.string(), z.number()).describe('A map of organic chemistry chapter names to the number of questions attempted.'),
  inorganicChemistryQuestionsAttempted: z.record(z.string(), z.number()).describe('A map of inorganic chemistry chapter names to the number of questions attempted.'),
  biologyQuestionsAttempted: z.record(z.string(), z.number()).describe('A map of biology chapter names to the number of questions attempted.'),
});

export type PersonalizedStudyRecommendationsInput = z.infer<typeof PersonalizedStudyRecommendationsInputSchema>;

const PersonalizedStudyRecommendationsOutputSchema = z.object({
  recommendations: z.string().describe('Personalized study recommendations based on the user provided data.'),
});

export type PersonalizedStudyRecommendationsOutput = z.infer<typeof PersonalizedStudyRecommendationsOutputSchema>;

export async function getPersonalizedStudyRecommendations(
  input: PersonalizedStudyRecommendationsInput
): Promise<PersonalizedStudyRecommendationsOutput> {
  return personalizedStudyRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedStudyRecommendationsPrompt',
  input: {schema: PersonalizedStudyRecommendationsInputSchema},
  output: {schema: PersonalizedStudyRecommendationsOutputSchema},
  prompt: `You are an expert NEET exam preparation coach. Analyze the student's syllabus completion and question attempt data to provide personalized study recommendations.

  Here is the student's data:

  Physics Syllabus Completion: {{JSON.stringify physicsCompletion}}
  Physical Chemistry Syllabus Completion: {{JSON.stringify physicalChemistryCompletion}}
  Organic Chemistry Syllabus Completion: {{JSON.stringify organicChemistryCompletion}}
  Inorganic Chemistry Syllabus Completion: {{JSON.stringify inorganicChemistryCompletion}}
  Biology Syllabus Completion: {{JSON.stringify biologyCompletion}}

  Physics Questions Attempted: {{JSON.stringify physicsQuestionsAttempted}}
  Physical Chemistry Questions Attempted: {{JSON.stringify physicalChemistryQuestionsAttempted}}
  Organic Chemistry Questions Attempted: {{JSON.stringify organicChemistryQuestionsAttempted}}
  Inorganic Chemistry Questions Attempted: {{JSON.stringify inorganicChemistryQuestionsAttempted}}
  Biology Questions Attempted: {{JSON.stringify biologyQuestionsAttempted}}

  Based on this data, provide specific and actionable study recommendations to help the student focus on their weak areas and improve their NEET exam preparation.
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
