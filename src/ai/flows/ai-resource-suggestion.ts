'use server';

/**
 * @fileOverview A learning resource suggestion AI agent.
 *
 * - suggestResources - A function that suggests learning resources based on a skill roadmap.
 * - SuggestResourcesInput - The input type for the suggestResources function.
 * - SuggestResourcesOutput - The return type for the suggestResources function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestResourcesInputSchema = z.object({
  skillRoadmap: z
    .string()
    .describe('The skill roadmap for which to suggest learning resources.'),
});
export type SuggestResourcesInput = z.infer<typeof SuggestResourcesInputSchema>;

const SuggestResourcesOutputSchema = z.object({
  resources: z
    .array(z.string())
    .describe('An array of relevant learning resources (e.g., tutorials, articles, courses).'),
});
export type SuggestResourcesOutput = z.infer<typeof SuggestResourcesOutputSchema>;

export async function suggestResources(input: SuggestResourcesInput): Promise<SuggestResourcesOutput> {
  return suggestResourcesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestResourcesPrompt',
  input: {schema: SuggestResourcesInputSchema},
  output: {schema: SuggestResourcesOutputSchema},
  prompt: `You are an AI assistant that suggests learning resources based on a skill roadmap.

  Given the following skill roadmap, suggest relevant learning resources (e.g., tutorials, articles, courses).
  Resources should be drawn from the internet, Kaggle, or public sources.
  Prioritize free content.

  Skill Roadmap: {{{skillRoadmap}}}
  Resources:`,
});

const suggestResourcesFlow = ai.defineFlow(
  {
    name: 'suggestResourcesFlow',
    inputSchema: SuggestResourcesInputSchema,
    outputSchema: SuggestResourcesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
