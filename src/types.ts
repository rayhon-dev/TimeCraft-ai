export type UserType = 'Student' | 'Developer' | 'Freelancer' | 'Professional' | 'Custom';

export interface Goal {
  id: string;
  title: string;
  deadline: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  requiredHours: number;
  type: 'Short Term' | 'Long Term';
}

export interface Skill {
  id: string;
  title: string;
  durationMonths: number;
}

export interface Availability {
  wakeUp: string;
  sleep: string;
  fixedCommitments: string[];
}

export interface Task {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  completed: boolean;
  energyLevel: 'High' | 'Medium' | 'Low';
}

export interface DayPlan {
  date: string;
  tasks: Task[];
  focusSuggestion: string;
  motivation: string;
}

export interface AppState {
  onboardingStep: number;
  setupStep: number;
  userType: UserType | null;
  availability: Availability;
  goals: Goal[];
  skills: Skill[];
  isGenerating: boolean;
  plan: DayPlan[] | null;
  currentScreen: 'onboarding' | 'setup' | 'home' | 'plan' | 'chat' | 'analytics' | 'profile';
}
