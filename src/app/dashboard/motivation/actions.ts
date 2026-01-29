
'use server';

import { generateQuote } from '@/ai/flows/generate-quote-flow';

export async function generateQuoteAction(exam: string): Promise<{ quote?: string; error?: string }> {
  try {
    const result = await generateQuote({ exam });
    return { quote: result.quote };
  } catch (error) {
    console.error('Error generating quote:', error);
    return { error: 'Failed to generate a quote. Please try again.' };
  }
}
