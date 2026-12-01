"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getQuizById } from "@/lib/quiz-data";
import { Quiz } from "@/lib/quiz-data";
import ResultsSummary from "@/components/quiz/ResultsSummary";
import QuestionCard from "@/components/quiz/QuestionCard";

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.quizId as string;
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const quizData = getQuizById(quizId);
    if (!quizData) {
      router.push("/");
      return;
    }
    setQuiz(quizData);

    const storedResults = sessionStorage.getItem(`quiz-results-${quizId}`);
    if (storedResults) {
      setResults(JSON.parse(storedResults));
      setLoading(false);
    } else {
      setError("No results found. Please take the quiz first.");
      setLoading(false);
    }
  }, [quizId, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !quiz || !results) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 max-w-md mx-4">
          <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Results Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error || "No results available for this quiz."}</p>
          <Link href={`/quiz/${quizId}`} className="inline-block px-6 py-3 rounded-lg text-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">
            Take Quiz
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">QuizMaster</Link>
            <div className="flex items-center gap-4">
              <Link href="/" className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700">
                Back to Quizzes
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{quiz.title} - Results</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Completed on {new Date().toLocaleDateString()}</p>
        </div>

        <ResultsSummary
          score={results.score}
          totalQuestions={results.totalQuestions}
          correctAnswers={results.correctAnswers}
          wrongAnswers={results.wrongAnswers}
          unanswered={results.unanswered}
          timeTaken={results.timeTaken}
          percentage={results.percentage}
        />

        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Question Review</h2>
          <div className="space-y-4">
            {quiz.questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                question={question}
                questionIndex={index}
                selectedAnswer={results.questionResults[index]?.userAnswer ?? null}
                onSelectAnswer={() => {}}
                showExplanation={true}
                isCorrect={results.questionResults[index]?.isCorrect}
              />
            ))}
          </div>
        </div>

        <div className="mt-8 flex gap-4">
          <Link
            href={`/quiz/${quizId}`}
            className="px-6 py-3 rounded-lg text-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Retake Quiz
          </Link>
          <Link
            href="/"
            className="px-6 py-3 rounded-lg text-lg font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Back to Quizzes
          </Link>
        </div>
      </main>
    </div>
  );
}
