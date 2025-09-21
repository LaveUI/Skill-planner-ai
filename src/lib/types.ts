export interface UserProfile {
  interests: string;
  skills: string;
}

export interface FormData extends UserProfile {
  learningGoals: string;
  timeAvailability: string;
}

export interface CareerPath {
  path: string;
  paragraph: string;
  tree: string;
  summary: string;
}

export interface CareerSuggestion {
  careerPaths: CareerPath[];
  reasoning: string;
}

export interface RoadmapStep {
  title: string;
  description: string;
  actionItems: string[];
}
