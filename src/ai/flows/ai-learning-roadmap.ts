'use server';

/**
 * @fileOverview This file defines the Genkit flow for generating a personalized learning roadmap.
 *
 * It includes:
 * - `generateLearningRoadmap`: A function to generate the learning roadmap.
 * - `LearningRoadmapInput`: The input type for the generateLearningRoadmap function.
 * - `LearningRoadmapOutput`: The output type for the generateLearningRoadmap function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LearningRoadmapInputSchema = z.object({
  careerPath: z.string().describe('The selected career path for which to generate a learning roadmap.'),
  userSkills: z.string().describe('A summary of the user\u0027s current skills and experience.'),
  timeAvailability: z
    .string()
    .describe(
      'The amount of time the user can dedicate to learning each week (e.g., \'5-10 hours per week\').'
    ),
  assessmentResults: z
    .string()
    .describe('The results of the skills assessment, highlighting areas of strength and weakness.'),
});
export type LearningRoadmapInput = z.infer<typeof LearningRoadmapInputSchema>;

const RoadmapStepSchema = z.object({
  title: z.string().describe('The title of the roadmap step.'),
  description: z.string().describe('A brief description of what this step entails.'),
  actionItems: z.array(z.string()).describe('A list of 2-3 specific, actionable tasks for this step that can be completed in a week.'),
});

const LearningRoadmapOutputSchema = z.object({
  roadmap: z.array(RoadmapStepSchema).describe('A detailed learning roadmap with achievable steps toward gaining the skills needed for the selected career path. Each step should be a week.'),
});
export type LearningRoadmapOutput = z.infer<typeof LearningRoadmapOutputSchema>;

export async function generateLearningRoadmap(input: LearningRoadmapInput): Promise<LearningRoadmapOutput> {
  return learningRoadmapFlow(input);
}

const prompt = ai.definePrompt({
  name: 'learningRoadmapPrompt',
  input: {schema: LearningRoadmapInputSchema},
  output: {schema: LearningRoadmapOutputSchema},
  prompt: `You are an AI career advisor. You generate a personalized learning roadmap for the user based on their selected career path, current skills, time availability, and assessment results.

  Career Path: {{{careerPath}}}
  User Skills: {{{userSkills}}}
  Time Availability: {{{timeAvailability}}}
  Assessment Results: {{{assessmentResults}}}

  Generate a learning roadmap with achievable steps. The roadmap should be a list of steps, where each step represents a week of learning.
  Each step in the roadmap should have a clear title, a short description, and a list of 2-3 specific, actionable tasks.
  Consider the user's time availability to ensure the roadmap is realistic. Break it down into clear weekly steps.
  Generate between 4 to 6 steps.
`,
});

const learningRoadmapFlow = ai.defineFlow(
  {
    name: 'learningRoadmapFlow',
    inputSchema: LearningRoadmapInputSchema,
    outputSchema: LearningRoadmapOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
