
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuoteInputSchema = z.object({
  exam: z.string().describe('The name of the competitive exam.'),
});
type GenerateQuoteInput = z.infer<typeof GenerateQuoteInputSchema>;


const GenerateQuoteOutputSchema = z.object({
  quote: z.string().describe('A short, motivational quote for a student preparing for a competitive exam.'),
});
type GenerateQuoteOutput = z.infer<typeof GenerateQuoteOutputSchema>;

export async function generateQuote(input: GenerateQuoteInput): Promise<GenerateQuoteOutput> {
  return generateQuoteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuotePrompt',
  input: {schema: GenerateQuoteInputSchema},
  output: {schema: GenerateQuoteOutputSchema},
  prompt: `Generate a short, powerful, and original motivational quote for a student preparing for the highly competitive {{exam}} exam in India. The quote should be inspiring and encourage perseverance and focus. Respond with a JSON object containing the quote, like this: {"quote": "Your generated quote here."}`,
});

const generateQuoteFlow = ai.defineFlow(
  {
    name: 'generateQuoteFlow',
    inputSchema: GenerateQuoteInputSchema,
    outputSchema: GenerateQuoteOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
