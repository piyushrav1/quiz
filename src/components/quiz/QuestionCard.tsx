"use client";

import { QuizQuestion } from "@/lib/quiz-data";

interface QuestionCardProps {
  question: QuizQuestion;
  questionIndex: number;
  selectedAnswer: number | null;
  onSelectAnswer: (answerIndex: number) => void;
  showExplanation: boolean;
  isCorrect?: boolean;
}

export default function QuestionCard({
  question,
  questionIndex,
  selectedAnswer,
  onSelectAnswer,
  showExplanation,
  isCorrect,
}: QuestionCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-start gap-4 mb-6">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 flex items-center justify-center font-semibold text-lg">
          {questionIndex + 1}
        </span>
        <div className="flex-1">
          <p className="text-lg font-medium text-gray-900 dark:text-white">{question.question}</p>
        </div>
      </div>

      <div className="space-y-3">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => !showExplanation && onSelectAnswer(index)}
            disabled={showExplanation}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
              showExplanation
                ? index === question.correctAnswer
                  ? "border-green-500 bg-green-50 dark:bg-green-900/30 text-green-900 dark:text-green-100"
                  : selectedAnswer === index
                  ? "border-red-500 bg-red-50 dark:bg-red-900/30 text-red-900 dark:text-red-100"
                  : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
                : selectedAnswer === index
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100"
                : "border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-700 dark:text-gray-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                showExplanation
                  ? index === question.correctAnswer
                    ? "border-green-500 text-green-500"
                    : selectedAnswer === index
                    ? "border-red-500 text-red-500"
                    : "border-gray-300 dark:border-gray-600"
                  : selectedAnswer === index
                  ? "border-blue-500 bg-blue-500 text-white"
                  : "border-gray-300 dark:border-gray-600"
              }`}>
                {showExplanation && index === question.correctAnswer && (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
                {showExplanation && selectedAnswer === index && index !== question.correctAnswer && (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                )}
                {!showExplanation && selectedAnswer === index && (
                  <span className="text-xs font-bold">✓</span>
                )}
                {!showExplanation && selectedAnswer !== index && (
                  <span className="text-gray-400 dark:text-gray-600">{String.fromCharCode(65 + index)}</span>
                )}
              </span>
              <span className="flex-1">{option}</span>
            </div>
          </button>
        ))}
      </div>

      {showExplanation && question.explanation && (
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="flex-shrink-0 w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-blue-800 dark:text-blue-200 text-sm"><strong>Explanation:</strong> {question.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}