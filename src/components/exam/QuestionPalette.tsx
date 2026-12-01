'use client';

import { useMemo } from 'react';
import { ExamSession, TestPaper, QuestionStatus } from '@/types';
import { getQuestionStatus } from '@/lib/exam-engine';

interface QuestionPaletteProps {
  session: ExamSession;
  testPaper: TestPaper;
  onQuestionClick: (index: number) => void;
  currentQuestionIndex: number;
  className?: string;
}

const STATUS_COLORS: Record<QuestionStatus, string> = {
  'not-answered': 'bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400',
  'answered': 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-800 dark:text-green-400',
  'marked-review': 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-400',
  'answered-marked': 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-400',
};

const STATUS_LABELS: Record<QuestionStatus, string> = {
  'not-answered': 'Not Answered',
  'answered': 'Answered',
  'marked-review': 'Marked for Review',
  'answered-marked': 'Answered & Marked',
};

export function QuestionPalette({
  session,
  testPaper,
  onQuestionClick,
  currentQuestionIndex,
  className = '',
}: QuestionPaletteProps) {
  const questionStatuses = useMemo(() => {
    return testPaper.questions.map((_, index) => ({
      index,
      status: getQuestionStatus(session, testPaper.questions[index].id),
      isCurrent: index === currentQuestionIndex,
    }));
  }, [session, testPaper, currentQuestionIndex]);

  const statusCounts = useMemo(() => {
    const counts: Record<QuestionStatus, number> = {
      'not-answered': 0,
      'answered': 0,
      'marked-review': 0,
      'answered-marked': 0,
    };
    questionStatuses.forEach(({ status }) => counts[status]++);
    return counts;
  }, [questionStatuses]);

  return (
    <div className={`w-full max-w-xs lg:max-w-sm ${className}`}>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            Question Palette
            <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
              ({testPaper.questions.length})
            </span>
          </h3>
        </div>

        <div className="p-4 border-b border-gray-200 dark:border-gray-700 space-y-2">
          {(['answered', 'not-answered', 'marked-review', 'answered-marked'] as QuestionStatus[]).map(status => (
            <div key={status} className="flex items-center gap-2 text-sm">
              <div
                className={`w-3 h-3 rounded border ${STATUS_COLORS[status]}`}
                title={STATUS_LABELS[status]}
              />
              <span className="text-gray-600 dark:text-gray-400 capitalize">{STATUS_LABELS[status].toLowerCase()}</span>
              <span className="ml-auto font-medium text-gray-900 dark:text-gray-100">
                {statusCounts[status]}
              </span>
            </div>
          ))}
        </div>

        <div className="p-4 max-h-[400px] overflow-y-auto">
          <div className="grid grid-cols-5 gap-2" role="list" aria-label="Question palette">
            {questionStatuses.map(({ index, status, isCurrent }) => (
              <button
                key={index}
                onClick={() => onQuestionClick(index)}
                className={`
                  w-10 h-10 rounded-lg border-2 text-sm font-medium transition-all
                  ${STATUS_COLORS[status]}
                  ${isCurrent ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-blue-500 scale-105' : ''}
                  hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
                aria-label={`Question ${index + 1}, ${STATUS_LABELS[status].toLowerCase()}${isCurrent ? ', current' : ''}`}
                aria-current={isCurrent ? 'true' : 'false'}
                disabled={isCurrent}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Click any question to navigate. Current question highlighted.
          </p>
        </div>
      </div>
    </div>
  );
}