'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateQuoteOutputSchema = z.object({
  quote: z.string().describe('A short, motivational quote for a student preparing for a competitive exam.'),
});
export type GenerateQuoteOutput = z.infer<typeof GenerateQuoteOutputSchema>;

export async function generateQuote(): Promise<GenerateQuoteOutput> {
  return generateQuoteFlow({});
}

const prompt = ai.definePrompt({
  name: 'generateQuotePrompt',
  output: {schema: GenerateQuoteOutputSchema},
  prompt: `Generate a short, powerful, and original motivational quote for a student preparing for the highly competitive NEET medical entrance exam in India. The quote should be inspiring and encourage perseverance and focus.`,
});

const generateQuoteFlow = ai.defineFlow(
  {
    name: 'generateQuoteFlow',
    outputSchema: GenerateQuoteOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
