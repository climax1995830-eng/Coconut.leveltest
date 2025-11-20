export enum AppState {
  WELCOME = 'WELCOME',
  LOADING_QUESTION = 'LOADING_QUESTION',
  QUIZ = 'QUIZ',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}

export interface Question {
  id: string;
  type: 'text' | 'listening' | 'image'; // New field
  mediaContent?: string; // Emoji for image, or specific script for audio
  text: string;
  options: string[];
  correctOptionIndex: number;
  difficultyLevel: number; // 0-10
  skillFocus: string; // Grammar, Vocabulary, Reading, Idioms, Listening
}

export interface AnswerHistory {
  question: Question;
  selectedOptionIndex: number;
  isCorrect: boolean;
  timeTakenSeconds: number;
}

export interface BookRecommendation {
  series: string; // Oxford, Cambridge, Wonders, Reading Explorer
  level: string;
  description: string;
}

export interface AssessmentResult {
  assessedLevel: number; // 0-10
  levelDescription: string;
  strengths: string[];
  weaknesses: string[];
  studyAdvice: string;
  recommendations: BookRecommendation[];
  metrics: {
    grammar: number;
    vocabulary: number;
    comprehension: number;
    listening: number; // Added listening metric
  };
}