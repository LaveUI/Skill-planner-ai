'use server';

/**
 * @fileOverview A flow to generate actionable items for a given learning roadmap step.
 *
 * - generateActionItems - A function that generates actionable items for a learning roadmap step.
 * - GenerateActionItemsInput - The input type for the generateActionItems function.
 * - GenerateActionItemsOutput - The return type for the generateActionItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateActionItemsInputSchema = z.object({
  roadmapStep: z.string().describe('A step in a learning roadmap.'),
  userAvailability: z.string().describe('The user\u2019s time availability per week.'),
});

export type GenerateActionItemsInput = z.infer<typeof GenerateActionItemsInputSchema>;

const GenerateActionItemsOutputSchema = z.object({
  actionItems: z.array(z.string()).describe('A list of actionable items for the roadmap step.'),
});

export type GenerateActionItemsOutput = z.infer<typeof GenerateActionItemsOutputSchema>;

export async function generateActionItems(input: GenerateActionItemsInput): Promise<GenerateActionItemsOutput> {
  return generateActionItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateActionItemsPrompt',
  input: {schema: GenerateActionItemsInputSchema},
  output: {schema: GenerateActionItemsOutputSchema},
  prompt: `You are an AI assistant designed to break down learning roadmap steps into actionable items that can be completed in under one week, based on user availability.

  Roadmap Step: {{{roadmapStep}}}
  User Availability: {{{userAvailability}}}

  Generate a list of actionable items that the user can take to complete the roadmap step. Each item should be specific, measurable, achievable, relevant, and time-bound (SMART).
  Format each item as a single sentence.
  Limit the list to a maximum of 5 items.

  Action Items:
  `,
});

const generateActionItemsFlow = ai.defineFlow(
  {
    name: 'generateActionItemsFlow',
    inputSchema: GenerateActionItemsInputSchema,
    outputSchema: GenerateActionItemsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
