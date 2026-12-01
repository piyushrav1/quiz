"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getQuizById } from "@/lib/quiz-data";
import { Quiz } from "@/lib/quiz-data";
import QuestionCard from "@/components/quiz/QuestionCard";
import Timer from "@/components/quiz/Timer";
import ProgressBar from "@/components/quiz/ProgressBar";
import QuestionNavigator from "@/components/quiz/QuestionNavigator";

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.id as string;
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const quizData = getQuizById(quizId);
    if (!quizData) { router.push("/"); return; }
    setQuiz(quizData);
    setTimeRemaining(quizData.timeLimit || 0);
    setIsActive(true);
    setLoading(false);
  }, [quizId, router]);

  useEffect(() => {
    if (!isActive || timeRemaining <= 0) return;
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) { setIsActive(false); handleSubmit(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive, timeRemaining]);

  const handleAnswer = (answerIndex: number) => {
    if (!quiz) return;
    const questionId = quiz.questions[currentIndex].id;
    setAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
  };

  const handleMarkReview = () => {
    setMarkedForReview(prev => {
      const next = new Set(prev);
      if (next.has(currentIndex)) next.delete(currentIndex);
      else next.add(currentIndex);
      return next;
    });
  };

  const handleNavigate = (index: number) => { setCurrentIndex(index); };

  const handleNext = () => { if (currentIndex < quiz!.questions.length - 1) setCurrentIndex(prev => prev + 1); };

  const handlePrev = () => { if (currentIndex > 0) setCurrentIndex(prev => prev - 1); };

  const handleSubmit = async () => {
    if (!quiz) return;
    setIsActive(false);
    try {
      const response = await fetch(`/api/quizzes/${quiz.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, timeTaken: (quiz.timeLimit || 0) - timeRemaining }),
      });
      if (response.ok) {
        const data = await response.json();
        setResults(data);
        setShowResults(true);
      }
    } catch (error) { console.error("Error submitting quiz:", error); }
  };

  if (loading || !quiz) {
    return (<div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>);
  }

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const isLastQuestion = currentIndex === quiz.questions.length - 1;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">QuizMaster</Link>
            <div className="flex items-center gap-4">
              {quiz.timeLimit && <Timer timeRemaining={timeRemaining} onTimeUp={handleSubmit} isActive={isActive} />}
              <ProgressBar current={currentIndex} total={quiz.questions.length} answeredCount={answeredCount} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <div className="mb-4"><h1 className="text-2xl font-bold text-gray-900 dark:text-white">{quiz.title}</h1><p className="text-gray-600 dark:text-gray-400">Question {currentIndex + 1} of {quiz.questions.length}</p></div>
            <QuestionCard question={currentQuestion} questionIndex={currentIndex} selectedAnswer={answers[currentQuestion.id] ?? null} onSelectAnswer={handleAnswer} showExplanation={showResults} isCorrect={showResults && results?.questionResults?.[currentIndex]?.isCorrect} />
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button onClick={handleMarkReview} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${markedForReview.has(currentIndex) ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700}"}`}>{markedForReview.has(currentIndex) ? "Unmark" : "Mark"} for Review</button>
              <div className="flex gap-3"><button onClick={handlePrev} disabled={currentIndex === 0} className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">Previous</button>{isLastQuestion ? (<button onClick={handleSubmit} className="px-6 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">Submit Quiz</button>) : (<button onClick={handleNext} className="px-6 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">Next</button>)}</div>
            </div>
          </div>
          <aside className="lg:col-span-1"><QuestionNavigator totalQuestions={quiz.questions.length} currentIndex={currentIndex} answeredQuestions={new Set(Object.keys(answers).map(k => quiz.questions.findIndex(q => q.id === k)))} markedForReview={markedForReview} onNavigate={handleNavigate} /></aside>
        </div>
      </main>

      {showResults && results && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700"><h2 className="text-2xl font-bold text-gray-900 dark:text-white">Quiz Complete!</h2></div>
            <div className="p-6"><p className="text-center text-gray-600 dark:text-gray-400 mb-6">Your results have been calculated.</p><button onClick={() => router.push(`/results/${quiz.id}`)} className="w-full px-6 py-3 rounded-lg text-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">View Detailed Results</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
