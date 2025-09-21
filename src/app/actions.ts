'use server';

import {
  suggestCareerPaths,
  type SuggestCareerPathsInput,
  type SuggestCareerPathsOutput,
} from '@/ai/flows/ai-career-path-suggestion';
import {
  generateLearningRoadmap,
  type LearningRoadmapInput,
} from '@/ai/flows/ai-learning-roadmap';

import {
  suggestResources,
  type SuggestResourcesInput,
} from '@/ai/flows/ai-resource-suggestion';
import { z } from 'zod';
import { RoadmapStep } from '@/lib/types';

export async function getCareerSuggestions(
  data: SuggestCareerPathsInput
): Promise<SuggestCareerPathsOutput> {
  const schema = z.object({
    interests: z.string().min(1, "Interests are required."),
    skills: z.string().min(1, "Skills are required."),
    learningGoals: z.string().min(1, "Learning goals are required."),
    timeAvailability: z.string().min(1, "Time availability is required."),
  });

  const validatedData = schema.parse(data);

  try {
    const result = await suggestCareerPaths(validatedData);
    return result;
  } catch (error) {
    console.error('Error in getCareerSuggestions:', error);
    throw new Error('Failed to get career suggestions from AI.');
  }
}

export async function getLearningRoadmap(
  data: LearningRoadmapInput
): Promise<RoadmapStep[]> {
  const schema = z.object({
    careerPath: z.string(),
    userSkills: z.string(),
    timeAvailability: z.string(),
    assessmentResults: z.string(),
  });
  const validatedData = schema.parse(data);
  try {
    const result = await generateLearningRoadmap(validatedData);
    return result.roadmap;
  } catch (error) {
    console.error('Error in getLearningRoadmap:', error);
    throw new Error('Failed to generate learning roadmap from AI.');
  }
}

export async function getResourceSuggestions(
  data: SuggestResourcesInput
): Promise<string[]> {
  const schema = z.object({
    skillRoadmap: z.string(),
  });
  const validatedData = schema.parse(data);
  try {
    const result = await suggestResources(validatedData);
    return result.resources;
  } catch (error) {
    console.error('Error in getResourceSuggestions:', error);
    throw new Error('Failed to get resource suggestions from AI.');
  }
}
