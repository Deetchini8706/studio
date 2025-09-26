'use server';

/**
 * @fileOverview A flow that provides a tooltip for a given BMI category on a BMI graph.
 *
 * - `getBmiTooltip` - A function that retrieves the appropriate tooltip for a given BMI category.
 * - `BmiTooltipInput` - The input type for the `getBmiTooltip` function.
 * - `BmiTooltipOutput` - The return type for the `getBmiTooltip` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BmiTooltipInputSchema = z.object({
  bmiCategory: z
    .string()
    .describe("The BMI category (e.g., 'Underweight', 'Normal weight', 'Overweight') to get a tooltip for."),
});
export type BmiTooltipInput = z.infer<typeof BmiTooltipInputSchema>;

const BmiTooltipOutputSchema = z.object({
  tooltipText: z.string().describe('The tooltip text for the given BMI category.'),
});
export type BmiTooltipOutput = z.infer<typeof BmiTooltipOutputSchema>;

export async function getBmiTooltip(input: BmiTooltipInput): Promise<BmiTooltipOutput> {
  return getBmiTooltipFlow(input);
}

const prompt = ai.definePrompt({
  name: 'bmiTooltipPrompt',
  input: {schema: BmiTooltipInputSchema},
  output: {schema: BmiTooltipOutputSchema},
  prompt: `You are a helpful health assistant. Generate a concise tooltip (under 50 words) that gives additional information about the BMI category: {{{bmiCategory}}}. Focus on the general health implications and provide useful, easy-to-understand advice. Be encouraging and supportive, avoid technical jargon. Do not include ranges of values, only the category name.`,
});

const getBmiTooltipFlow = ai.defineFlow(
  {
    name: 'getBmiTooltipFlow',
    inputSchema: BmiTooltipInputSchema,
    outputSchema: BmiTooltipOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
