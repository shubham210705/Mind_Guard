
import { MCQQuestion, Category } from './types';

export const CATEGORIES: Category[] = [
  'Student', 'Working Professional', 'Entrepreneur', 'Couple', 'Single', 'Farmer', 'Homemaker', 'Content Creator', 'Other'
];

export const ONBOARDING_QUESTIONS: MCQQuestion[] = [
  {
    id: 'overall_stress',
    question: "How stressed do you feel most days?",
    options: [
      { label: "Very calm", weight: 1 },
      { label: "Slightly stressed", weight: 4 },
      { label: "Moderately stressed", weight: 7 },
      { label: "Highly stressed", weight: 10 }
    ]
  },
  {
    id: 'sleep_quality',
    question: "How would you rate your sleep quality recently?",
    options: [
      { label: "Excellent", weight: 1 },
      { label: "Good", weight: 3 },
      { label: "Restless", weight: 6 },
      { label: "Insomnia/Poor", weight: 10 }
    ]
  },
  {
    id: 'energy_level',
    question: "What is your typical energy level during the day?",
    options: [
      { label: "Full of energy", weight: 1 },
      { label: "Steady", weight: 4 },
      { label: "Fluctuating", weight: 7 },
      { label: "Always exhausted", weight: 10 }
    ]
  },
  {
    id: 'mood_freq',
    question: "How often do you feel overwhelmed or anxious?",
    options: [
      { label: "Rarely", weight: 1 },
      { label: "Occasionally", weight: 4 },
      { label: "Often", weight: 8 },
      { label: "Every day", weight: 10 }
    ]
  },
  {
    id: 'pressure_sources',
    question: "How often does external pressure affect your mental state?",
    options: [
      { label: "Almost never", weight: 1 },
      { label: "Manageable", weight: 4 },
      { label: "Heavily", weight: 8 },
      { label: "Unbearable", weight: 10 }
    ]
  },
  {
    id: 'motivation',
    question: "How motivated do you feel to complete tasks?",
    options: [
      { label: "Very motivated", weight: 1 },
      { label: "Somewhat motivated", weight: 4 },
      { label: "Lacking drive", weight: 7 },
      { label: "Completely unmotivated", weight: 10 }
    ]
  },
  {
    id: 'work_life',
    question: "How balanced is your personal and work/study life?",
    options: [
      { label: "Perfectly balanced", weight: 1 },
      { label: "Decent balance", weight: 4 },
      { label: "Struggling to balance", weight: 7 },
      { label: "Completely out of sync", weight: 10 }
    ]
  }
];

export const DAILY_CHECKIN_QUESTIONS: MCQQuestion[] = [
  {
    id: 'daily_stress',
    question: "Stress level today (1-10)?",
    options: [
      { label: "1-2 (Calm)", weight: 2 },
      { label: "3-4 (Light)", weight: 4 },
      { label: "5-6 (Moderate)", weight: 6 },
      { label: "7-8 (Heavy)", weight: 8 },
      { label: "9-10 (Extreme)", weight: 10 }
    ]
  },
  {
    id: 'daily_mood',
    question: "Main mood today?",
    options: [
      { label: "Happy/Positive", weight: 1 },
      { label: "Neutral", weight: 4 },
      { label: "Irritable", weight: 7 },
      { label: "Anxious/Sad", weight: 10 }
    ]
  },
  {
    id: 'daily_sleep',
    question: "How did you sleep last night?",
    options: [
      { label: "Great", weight: 1 },
      { label: "Average", weight: 5 },
      { label: "Toss and turn", weight: 8 },
      { label: "Barely slept", weight: 10 }
    ]
  },
  {
    id: 'daily_trigger',
    question: "Main stress trigger today?",
    options: [
      { label: "Work/Education", weight: 8 },
      { label: "Health", weight: 6 },
      { label: "Finance", weight: 7 },
      { label: "None / Good day", weight: 1 }
    ]
  }
];
