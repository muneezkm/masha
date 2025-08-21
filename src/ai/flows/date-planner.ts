// Date Planner flow to suggest meeting dates based on availability.
'use server';

/**
 * @fileOverview A smart date planner AI agent.
 * 
 * - smartDatePlanner - A function that handles the date planning process.
 * - SmartDatePlannerInput - The input type for the smartDatePlanner function.
 * - SmartDatePlannerOutput - The return type for the smartDatePlanner function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartDatePlannerInputSchema = z.object({
  availabilityData: z
    .string()
    .describe(
      'A string representing the availability of each member in the group. Example: Member1: Mon, Tue; Member2: Tue, Wed; ...'
    ),
  numSuggestions: z
    .number()
    .default(3)
    .describe('The number of meeting date suggestions to generate.'),
  additionalConstraints: z
    .string()
    .optional()
    .describe('Any additional constraints to consider when suggesting dates.'),
});

export type SmartDatePlannerInput = z.infer<typeof SmartDatePlannerInputSchema>;

const SmartDatePlannerOutputSchema = z.object({
  suggestedDates: z
    .array(z.string())
    .describe('An array of suggested meeting dates.'),
  reasoning: z
    .string()
    .describe('The AI reasoning behind the suggested dates.'),
});

export type SmartDatePlannerOutput = z.infer<typeof SmartDatePlannerOutputSchema>;

export async function smartDatePlanner(input: SmartDatePlannerInput): Promise<SmartDatePlannerOutput> {
  return smartDatePlannerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartDatePlannerPrompt',
  input: {schema: SmartDatePlannerInputSchema},
  output: {schema: SmartDatePlannerOutputSchema},
  prompt: `You are a helpful AI assistant that suggests the best meeting dates for a group based on their availabilities.

Consider the following availability data:
{{{availabilityData}}}

Suggest {{{numSuggestions}}} possible meeting dates, taking into account any additional constraints: {{{additionalConstraints}}}

Explain your reasoning for choosing those dates.
`,
});

const smartDatePlannerFlow = ai.defineFlow(
  {
    name: 'smartDatePlannerFlow',
    inputSchema: SmartDatePlannerInputSchema,
    outputSchema: SmartDatePlannerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
