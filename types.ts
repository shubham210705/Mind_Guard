
export type Category = 'Student' | 'Working Professional' | 'Entrepreneur' | 'Couple' | 'Single' | 'Farmer' | 'Homemaker' | 'Content Creator' | 'Other';

export interface MCQOption {
  label: string;
  weight: number;
}

export interface MCQQuestion {
  id: string;
  question: string;
  options: MCQOption[];
}

export interface DailyLog {
  date: string;
  score: number;
  mood: string;
  trigger: string;
}

export interface UserProfile {
  name: string;
  category: Category;
  onboardingAnswers: Record<string, number>;
  dailyLogs: DailyLog[];
  onboarded: boolean;
}

export enum StressLevel {
  Low = 'Low',
  Moderate = 'Moderate',
  High = 'High'
}
