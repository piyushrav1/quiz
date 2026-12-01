import { ExamSession, UserAnswer, TestPaper, Question, ExamConfig } from '@/types';
import { generateId } from '@/lib/db';

export function createExamSession(
  testPaper: TestPaper,
  mode: 'timed' | 'free',
  options: { checkAnswerImmediately?: boolean } = {}
): ExamSession {
  const config = testPaper.config;
  const sectionTimers: Record<string, number> = {};

  if (config.sections) {
    config.sections.forEach(section => {
      if (section.durationMinutes) {
        sectionTimers[section.name] = section.durationMinutes * 60;
      }
    });
  }

  return {
    id: generateId(),
    testPaperId: testPaper.id,
    mode,
    startTime: Date.now(),
    durationSeconds: config.durationMinutes * 60,
    sectionTimers: Object.keys(sectionTimers).length > 0 ? sectionTimers : undefined,
    answers: {},
    currentQuestionIndex: 0,
    isSubmitted: false,
    isPaused: false,
    checkAnswerImmediately: options.checkAnswerImmediately,
  };
}

export function getCurrentQuestion(session: ExamSession, testPaper: TestPaper): Question | null {
  if (session.currentQuestionIndex >= 0 && session.currentQuestionIndex < testPaper.questions.length) {
    return testPaper.questions[session.currentQuestionIndex];
  }
  return null;
}

export function getQuestionStatus(
  session: ExamSession,
  questionId: string
): 'answered' | 'not-answered' | 'marked-review' | 'answered-marked' {
  const answer = session.answers[questionId];
  if (!answer) return 'not-answered';
  if (answer.selectedOptions.length > 0 && answer.markedForReview) return 'answered-marked';
  if (answer.selectedOptions.length > 0) return 'answered';
  if (answer.markedForReview) return 'marked-review';
  return 'not-answered';
}

export function selectOption(
  session: ExamSession,
  questionId: string,
  optionIndex: number,
  isMultiSelect: boolean
): ExamSession {
  const answer = session.answers[questionId] || {
    questionId,
    selectedOptions: [],
    markedForReview: false,
    timeSpent: 0,
    startTime: Date.now(),
  };

  if (isMultiSelect) {
    const index = answer.selectedOptions.indexOf(optionIndex);
    if (index >= 0) {
      answer.selectedOptions.splice(index, 1);
    } else {
      answer.selectedOptions.push(optionIndex);
    }
  } else {
    answer.selectedOptions = [optionIndex];
  }

  return {
    ...session,
    answers: {
      ...session.answers,
      [questionId]: answer,
    },
  };
}

export function toggleMarkForReview(session: ExamSession, questionId: string): ExamSession {
  const answer = session.answers[questionId];
  if (!answer) return session;

  return {
    ...session,
    answers: {
      ...session.answers,
      [questionId]: {
        ...answer,
        markedForReview: !answer.markedForReview,
      },
    },
  };
}

export function goToQuestion(session: ExamSession, index: number, testPaper: TestPaper): ExamSession {
  if (index < 0 || index >= testPaper.questions.length) return session;
  if (index === session.currentQuestionIndex) return session;

  const now = Date.now();
  const currentQuestion = testPaper.questions[session.currentQuestionIndex];
  const updatedAnswers = { ...session.answers };

  if (currentQuestion) {
    const currentAnswer = updatedAnswers[currentQuestion.id] || {
      questionId: currentQuestion.id,
      selectedOptions: [],
      markedForReview: false,
      timeSpent: 0,
      startTime: now,
    };
    currentAnswer.timeSpent += now - currentAnswer.startTime;
    currentAnswer.startTime = now;
    updatedAnswers[currentQuestion.id] = currentAnswer;
  }

  const nextQuestion = testPaper.questions[index];
  if (nextQuestion) {
    if (!updatedAnswers[nextQuestion.id]) {
      updatedAnswers[nextQuestion.id] = {
        questionId: nextQuestion.id,
        selectedOptions: [],
        markedForReview: false,
        timeSpent: 0,
        startTime: now,
      };
    } else {
      updatedAnswers[nextQuestion.id].startTime = now;
    }
  }

  return {
    ...session,
    currentQuestionIndex: index,
    answers: updatedAnswers,
  };
}

export function goToNext(session: ExamSession, testPaper: TestPaper): ExamSession {
  return goToQuestion(session, session.currentQuestionIndex + 1, testPaper);
}

export function goToPrevious(session: ExamSession, testPaper: TestPaper): ExamSession {
  return goToQuestion(session, session.currentQuestionIndex - 1, testPaper);
}

export function pauseExam(session: ExamSession): ExamSession {
  if (session.isPaused || session.isSubmitted) return session;

  const now = Date.now();
  const updatedAnswers = { ...session.answers };

  Object.keys(updatedAnswers).forEach(qId => {
    const answer = updatedAnswers[qId];
    answer.timeSpent += now - answer.startTime;
    answer.startTime = now;
  });

  return {
    ...session,
    isPaused: true,
    answers: updatedAnswers,
  };
}

export function resumeExam(session: ExamSession): ExamSession {
  if (!session.isPaused || session.isSubmitted) return session;

  const now = Date.now();
  const updatedAnswers = { ...session.answers };

  Object.keys(updatedAnswers).forEach(qId => {
    updatedAnswers[qId].startTime = now;
  });

  return {
    ...session,
    isPaused: false,
    answers: updatedAnswers,
  };
}

export function submitExam(session: ExamSession): ExamSession {
  const now = Date.now();
  const updatedAnswers = { ...session.answers };

  Object.keys(updatedAnswers).forEach(qId => {
    const answer = updatedAnswers[qId];
    answer.timeSpent += now - answer.startTime;
  });

  return {
    ...session,
    isSubmitted: true,
    endTime: now,
    answers: updatedAnswers,
  };
}

export function calculateTimeRemaining(session: ExamSession): number {
  if (session.isPaused) return session.durationSeconds;
  if (session.isSubmitted) return 0;

  const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
  return Math.max(0, session.durationSeconds - elapsed);
}

export function calculateSectionTimeRemaining(session: ExamSession, sectionName: string): number | null {
  if (!session.sectionTimers || !session.sectionTimers[sectionName]) return null;
  if (session.isPaused) return session.sectionTimers[sectionName];
  if (session.isSubmitted) return 0;

  const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
  return Math.max(0, session.sectionTimers[sectionName] - elapsed);
}

export function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatElapsedTime(seconds: number): string {
  return formatTime(seconds);
}

export function isAnswerCorrect(userAnswer: number[], correctAnswer: number | number[]): boolean {
  const correct = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
  const user = [...userAnswer].sort((a, b) => a - b);
  const corr = [...correct].sort((a, b) => a - b);
  return user.length === corr.length && user.every((val, idx) => val === corr[idx]);
}

export function calculateScore(
  session: ExamSession,
  testPaper: TestPaper
): { score: number; maxScore: number; correct: number; wrong: number; unattempted: number; markedForReview: number } {
  let score = 0;
  let maxScore = 0;
  let correct = 0;
  let wrong = 0;
  let unattempted = 0;
  let markedForReview = 0;

  const { correct: correctMarks, wrong: wrongMarks } = testPaper.config.negativeMarking;

  testPaper.questions.forEach(question => {
    const qMarks = question.marks ?? correctMarks;
    const qNegativeMarks = question.negativeMarks ?? wrongMarks;
    maxScore += qMarks;

    const answer = session.answers[question.id];

    if (answer?.markedForReview) markedForReview++;

    if (!answer || answer.selectedOptions.length === 0) {
      unattempted++;
      return;
    }

    const isCorrect = isAnswerCorrect(answer.selectedOptions, question.correctAnswer);

    if (isCorrect) {
      correct++;
      score += qMarks;
    } else {
      wrong++;
      score -= qNegativeMarks;
    }
  });

  return { score, maxScore, correct, wrong, unattempted, markedForReview };
}