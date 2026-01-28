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
  prompt: `You are an expert NEET exam preparation coach. Analyze the student's syllabus completion and question attempt data to provide personalized study recommendations.

  Here is the student's data:

  Physics Syllabus Completion: {{physicsCompletion}}
  Physical Chemistry Syllabus Completion: {{physicalChemistryCompletion}}
  Organic Chemistry Syllabus Completion: {{organicChemistryCompletion}}
  Inorganic Chemistry Syllabus Completion: {{inorganicChemistryCompletion}}
  Biology Syllabus Completion: {{biologyCompletion}}

  Physics Questions Attempted: {{physicsQuestionsAttempted}}
  Physical Chemistry Questions Attempted: {{physicalChemistryQuestionsAttempted}}
  Organic Chemistry Questions Attempted: {{organicChemistryQuestionsAttempted}}
  Inorganic Chemistry Questions Attempted: {{inorganicChemistryQuestionsAttempted}}
  Biology Questions Attempted: {{biologyQuestionsAttempted}}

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
