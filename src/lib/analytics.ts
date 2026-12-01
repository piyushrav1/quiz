import { ExamSession, TestPaper, ExamResult, QuestionResult, SectionPerformance, Question, TimeAccuracyInsight } from '@/types';
import { isAnswerCorrect, calculateScore } from '@/lib/exam-engine';

export function generateExamResult(
  session: ExamSession,
  testPaper: TestPaper
): ExamResult {
  const { score, maxScore, correct, wrong, unattempted, markedForReview } = calculateScore(session, testPaper);
  const totalQuestions = testPaper.questions.length;
  const attempted = totalQuestions - unattempted;
  const accuracy = totalQuestions > 0 ? (correct / totalQuestions) * 100 : 0;
  const totalTimeTaken = session.endTime ? Math.floor((session.endTime - session.startTime) / 1000) : 0;
  const averageTimePerQuestion = attempted > 0 ? totalTimeTaken / attempted : 0;

  const questionResults: QuestionResult[] = testPaper.questions.map(question => {
    const answer = session.answers[question.id];
    const userAnswer = answer?.selectedOptions || [];
    const correctAnswer = Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer];
    const isCorrect = isAnswerCorrect(userAnswer, question.correctAnswer);
    const isAttempted = userAnswer.length > 0;
    const timeSpent = answer?.timeSpent || 0;

    return {
      questionId: question.id,
      questionText: question.text,
      options: question.options,
      userAnswer,
      correctAnswer,
      isCorrect,
      isAttempted,
      markedForReview: answer?.markedForReview || false,
      timeSpent,
      explanation: question.explanation,
      section: question.section,
    };
  });

  const sectionPerformance = generateSectionPerformance(testPaper, session, questionResults);
  const timeAccuracyInsights = generateTimeAccuracyInsights(questionResults, averageTimePerQuestion);

  return {
    id: `result-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    testPaperId: testPaper.id,
    testPaperName: testPaper.name,
    mode: session.mode,
    sessionId: session.id,
    submittedAt: session.endTime || Date.now(),
    totalQuestions,
    attempted,
    correct,
    wrong,
    unattempted,
    markedForReview,
    accuracy,
    totalScore: score,
    maxPossibleScore: maxScore,
    totalTimeTaken,
    averageTimePerQuestion,
    sectionPerformance,
    questionResults,
    timeAccuracyInsights,
  };
}

function generateSectionPerformance(
  testPaper: TestPaper,
  session: ExamSession,
  questionResults: QuestionResult[]
): SectionPerformance[] {
  const sections = new Map<string, QuestionResult[]>();

  questionResults.forEach(qr => {
    const section = qr.section || 'General';
    if (!sections.has(section)) {
      sections.set(section, []);
    }
    sections.get(section)!.push(qr);
  });

  return Array.from(sections.entries()).map(([section, results]) => {
    const totalQuestions = results.length;
    const attempted = results.filter(r => r.isAttempted).length;
    const correct = results.filter(r => r.isCorrect).length;
    const wrong = results.filter(r => r.isAttempted && !r.isCorrect).length;
    const unattempted = totalQuestions - attempted;
    const accuracy = totalQuestions > 0 ? (correct / totalQuestions) * 100 : 0;
    const timeSpent = results.reduce((sum, r) => sum + r.timeSpent, 0);

    let score = 0;
    let maxScore = 0;

    results.forEach(r => {
      const question = testPaper.questions.find(q => q.id === r.questionId);
      const qMarks = question?.marks ?? testPaper.config.negativeMarking.correct;
      const qNegativeMarks = question?.negativeMarks ?? testPaper.config.negativeMarking.wrong;
      maxScore += qMarks;

      if (r.isCorrect) {
        score += qMarks;
      } else if (r.isAttempted) {
        score -= qNegativeMarks;
      }
    });

    return {
      section,
      totalQuestions,
      attempted,
      correct,
      wrong,
      unattempted,
      accuracy,
      score,
      maxScore,
      timeSpent,
    };
  });
}

function generateTimeAccuracyInsights(
  questionResults: QuestionResult[],
  averageTime: number
): TimeAccuracyInsight[] {
  return questionResults
    .filter(r => r.isAttempted)
    .map(r => {
      const timeRatio = averageTime > 0 ? r.timeSpent / averageTime : 1;
      let insight: 'rushed' | 'overtime' | 'optimal' = 'optimal';

      if (timeRatio < 0.3) insight = 'rushed';
      else if (timeRatio > 2.5) insight = 'overtime';

      return {
        questionId: r.questionId,
        questionText: r.questionText,
        timeSpent: r.timeSpent,
        averageTime,
        isCorrect: r.isCorrect,
        insight,
      };
    });
}

export function filterQuestionResults(
  results: QuestionResult[],
  filter: 'all' | 'correct' | 'incorrect' | 'unattempted' | 'marked'
): QuestionResult[] {
  switch (filter) {
    case 'correct':
      return results.filter(r => r.isCorrect);
    case 'incorrect':
      return results.filter(r => r.isAttempted && !r.isCorrect);
    case 'unattempted':
      return results.filter(r => !r.isAttempted);
    case 'marked':
      return results.filter(r => r.markedForReview);
    default:
      return results;
  }
}

export function getIncorrectQuestions(results: QuestionResult[]): QuestionResult[] {
  return results.filter(r => r.isAttempted && !r.isCorrect);
}