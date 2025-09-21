'use server';

/**
 * @fileOverview An AI agent that suggests personalized career paths based on user data.
 *
 * - suggestCareerPaths - A function that suggests career paths.
 * - SuggestCareerPathsInput - The input type for the suggestCareerPaths function.
 * - SuggestCareerPathsOutput - The return type for the suggestCareerPaths function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCareerPathsInputSchema = z.object({
  interests: z.string().describe('The interests of the user, comma separated.'),
  skills: z.string().describe('The skills of the user, comma separated.'),
  learningGoals: z.string().describe('What the user wants to learn.'),
  timeAvailability: z
    .string()
    .describe('The time availability of the user, e.g., 10 hours per week.'),
});
export type SuggestCareerPathsInput = z.infer<
  typeof SuggestCareerPathsInputSchema
>;

const CareerPathSchema = z.object({
  path: z.string().describe('The name of the career path.'),
  paragraph: z
    .string()
    .describe('A detailed paragraph describing the career path and why it fits the user.'),
  tree: z
    .string()
    .describe('A hierarchical list/tree view of the career path, showing key components.'),
  summary: z
    .string()
    .describe('A concise 2-3 line summary of the career path.'),
});

const SuggestCareerPathsOutputSchema = z.object({
  careerPaths: z
    .array(CareerPathSchema)
    .describe('The suggested career paths for the user, with multiple view formats.'),
  reasoning: z
    .string()
    .describe('The overall reasoning behind the suggested career paths, formatted as markdown.'),
});
export type SuggestCareerPathsOutput = z.infer<
  typeof SuggestCareerPathsOutputSchema
>;

export async function suggestCareerPaths(
  input: SuggestCareerPathsInput
): Promise<SuggestCareerPathsOutput> {
  return suggestCareerPathsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCareerPathsPrompt',
  input: {schema: SuggestCareerPathsInputSchema},
  output: {schema: SuggestCareerPathsOutputSchema},
  prompt: `You are a career counselor who suggests personalized career paths based on the user's interests, skills, learning goals and time availability.

Your suggestions should be tailored to the evolving job market, including creative, unique, and future-focused roles.

Consider the user's interests, skills, learning goals and time availability to suggest 3 career paths that align with their profile.

For each career path, provide three different views:
1.  **Paragraph View**: A detailed paragraph describing the career path and why it's a good fit for the user.
2.  **Tree View**: A hierarchical list using bullet points (e.g., "AI/ML Engineer -> Python + CV -> Character behavior -> Adaptive gameplay -> Analytics.")
3.  **Summary View**: A concise 1-2 sentence summary of the role.

Also, provide a general reasoning for your overall selection of career paths. **Format your reasoning using markdown.** Use bullet points for lists and bold keywords to make it easy to read.

Interests: {{{interests}}}
Skills: {{{skills}}}
Learning Goals: {{{learningGoals}}}
Time Availability: {{{timeAvailability}}}`,
});

const suggestCareerPathsFlow = ai.defineFlow(
  {
    name: 'suggestCareerPathsFlow',
    inputSchema: SuggestCareerPathsInputSchema,
    outputSchema: SuggestCareerPathsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
