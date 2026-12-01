export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number | number[];
  explanation?: string;
  section?: string;
  marks?: number;
  negativeMarks?: number;
}

export interface ExamConfig {
  name: string;
  negativeMarking: {
    correct: number;
    wrong: number;
  };
  durationMinutes: number;
  sections?: SectionConfig[];
}

export interface SectionConfig {
  name: string;
  durationMinutes?: number;
  questions: string[];
}

export interface TestPaper {
  id: string;
  name: string;
  config: ExamConfig;
  questions: Question[];
  createdAt: number;
  updatedAt: number;
}

export interface UserAnswer {
  questionId: string;
  selectedOptions: number[];
  markedForReview: boolean;
  timeSpent: number;
  startTime: number;
}

export interface ExamSession {
  id: string;
  testPaperId: string;
  mode: 'timed' | 'free';
  startTime: number;
  endTime?: number;
  durationSeconds: number;
  sectionTimers?: Record<string, number>;
  answers: Record<string, UserAnswer>;
  currentQuestionIndex: number;
  isSubmitted: boolean;
  isPaused: boolean;
  checkAnswerImmediately?: boolean;
}

export interface ExamResult {
  id: string;
  testPaperId: string;
  testPaperName: string;
  mode: 'timed' | 'free';
  sessionId: string;
  submittedAt: number;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  unattempted: number;
  markedForReview: number;
  accuracy: number;
  totalScore: number;
  maxPossibleScore: number;
  totalTimeTaken: number;
  averageTimePerQuestion: number;
  sectionPerformance: SectionPerformance[];
  questionResults: QuestionResult[];
  timeAccuracyInsights: TimeAccuracyInsight[];
}

export interface SectionPerformance {
  section: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  unattempted: number;
  accuracy: number;
  score: number;
  maxScore: number;
  timeSpent: number;
}

export interface QuestionResult {
  questionId: string;
  questionText: string;
  options: string[];
  userAnswer: number[];
  correctAnswer: number[];
  isCorrect: boolean;
  isAttempted: boolean;
  markedForReview: boolean;
  timeSpent: number;
  explanation?: string;
  section?: string;
}

export interface TimeAccuracyInsight {
  questionId: string;
  questionText: string;
  timeSpent: number;
  averageTime: number;
  isCorrect: boolean;
  insight: 'rushed' | 'overtime' | 'optimal';
}

export type QuestionStatus = 'answered' | 'not-answered' | 'marked-review' | 'answered-marked';

export interface UploadedJson {
  examName?: string;
  negativeMarking?: { correct: number; wrong: number };
  durationMinutes?: number;
  sections?: SectionConfig[];
  questions: Question[];
}

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}