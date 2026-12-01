export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  timeLimit?: number;
  category: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface QuizResult {
  quizId: string;
  answers: Record<string, number>;
  score: number;
  totalQuestions: number;
  completedAt: string;
  timeTaken?: number;
}

export const quizzes: Quiz[] = [];

export function getQuizById(id: string): Quiz | undefined {
  return quizzes.find(quiz => quiz.id === id);
}

export function getAllQuizzes(): Quiz[] {
  return quizzes;
}

export function getQuizzesByCategory(category: string): Quiz[] {
  return quizzes.filter(quiz => quiz.category === category);
}

export function getCategories(): string[] {
  return [...new Set(quizzes.map(quiz => quiz.category))];
}