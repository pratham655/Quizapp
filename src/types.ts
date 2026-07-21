export interface Question {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: string;
  topic: string;
  category: string;
}

export interface QuizResult {
  id: string;
  date: string;
  category: string;
  subject: string;
  topic: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
  xpEarned: number;
  accuracy: number;
  quizType: "general" | "coding" | "scenario" | "numerical" | "interview";
}

export interface UserProfile {
  name: string;
  avatar: string; // URL or identifier
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  dailyChallengeCompleted: boolean;
  bookmarkedQuestions: Question[];
  weakTopics: { [key: string]: number }; // topic -> failure count
  strongTopics: { [key: string]: number }; // topic -> success count
  quizHistory: QuizResult[];
}

export interface LeaderboardUser {
  name: string;
  avatar: string;
  xp: number;
  level: number;
  isCurrentUser?: boolean;
}

export interface AIRecommendation {
  topic: string;
  reason: string;
  strategy: string;
}
