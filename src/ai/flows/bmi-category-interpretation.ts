'use server';

/**
 * @fileOverview Generates a textual summary of the BMI result, including the category and potential health implications.
 *
 * - generateBmiInterpretation - A function that generates the BMI interpretation.
 * - BmiInterpretationInput - The input type for the generateBmiInterpretation function.
 * - BmiInterpretationOutput - The return type for the generateBmiInterpretation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BmiInterpretationInputSchema = z.object({
  bmi: z.number().describe('The BMI value to interpret.'),
});
export type BmiInterpretationInput = z.infer<typeof BmiInterpretationInputSchema>;

const BmiInterpretationOutputSchema = z.object({
  interpretation: z.string().describe('A textual summary of the BMI result.'),
});
export type BmiInterpretationOutput = z.infer<typeof BmiInterpretationOutputSchema>;

export async function generateBmiInterpretation(input: BmiInterpretationInput): Promise<BmiInterpretationOutput> {
  try {
    return await bmiInterpretationFlow(input);
  } catch (error: any) {
    console.error('Error in BMI interpretation flow:', error);
    let errorMessage = 'An error occurred while generating the AI interpretation.';
    if (error.message && (error.message.includes('API_KEY_INVALID') || error.message.includes('API key not valid'))) {
      errorMessage = 'The AI-powered interpretation could not be generated because the API key is invalid. Please add a valid GEMINI_API_KEY to your .env file.';
    }
    return { interpretation: errorMessage };
  }
}

const prompt = ai.definePrompt({
  name: 'bmiInterpretationPrompt',
  input: {schema: BmiInterpretationInputSchema},
  output: {schema: BmiInterpretationOutputSchema},
  prompt: `You are a health expert. Generate a short, concise textual summary of the BMI result.

  BMI: {{{bmi}}}

  Include the BMI category and potential health implications.  The BMI categories are:
  - Severe Thinness: < 16.0
  - Moderate Thinness: 16.0 - 16.9
  - Mild Thinness: 17.0 - 18.4
  - Normal weight: 18.5 - 24.9
  - Pre-obese / Overweight: 25.0 - 29.9
  - Obesity Class I: 30.0 - 34.9
  - Obesity Class II: 35.0 - 39.9
  - Obesity Class III: >= 40.0`,
});

const bmiInterpretationFlow = ai.defineFlow(
  {
    name: 'bmiInterpretationFlow',
    inputSchema: BmiInterpretationInputSchema,
    outputSchema: BmiInterpretationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
