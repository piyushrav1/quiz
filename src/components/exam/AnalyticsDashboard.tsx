'use client';

import { useState } from 'react';
import { ExamResult, QuestionResult, SectionPerformance, TimeAccuracyInsight } from '@/types';
import { filterQuestionResults } from '@/lib/analytics';
import { Button } from '@/components/ui/Button';

interface AnalyticsDashboardProps {
  result: ExamResult;
  onReattemptIncorrect: () => void;
  onBackToDashboard: () => void;
}

const FILTERS = ['all', 'correct', 'incorrect', 'unattempted', 'marked'] as const;
type FilterType = typeof FILTERS[number];

export function AnalyticsDashboard({ result, onReattemptIncorrect, onBackToDashboard }: AnalyticsDashboardProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());

  const filteredQuestions = filterQuestionResults(result.questionResults, activeFilter);
  const incorrectQuestions = result.questionResults.filter(q => q.isAttempted && !q.isCorrect);

  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    if (percentage >= 80) return 'text-green-600 dark:text-green-400';
    if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 80) return 'text-green-600 dark:text-green-400';
    if (accuracy >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{result.testPaperName}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {result.mode === 'timed' ? 'Timed Mode' : 'Free Practice Mode'} • Submitted {new Date(result.submittedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={onBackToDashboard}>Back to Dashboard</Button>
              {incorrectQuestions.length > 0 && (
                <Button variant="primary" onClick={onReattemptIncorrect}>
                  Re-attempt Incorrect ({incorrectQuestions.length})
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Overall Performance</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                  label="Total Score"
                  value={`${result.totalScore.toFixed(1)} / ${result.maxPossibleScore}`}
                  color={getScoreColor(result.totalScore, result.maxPossibleScore)}
                />
                <StatCard
                  label="Accuracy"
                  value={`${result.accuracy.toFixed(1)}%`}
                  color={getAccuracyColor(result.accuracy)}
                />
                <StatCard
                  label="Correct"
                  value={result.correct.toString()}
                  color="text-green-600 dark:text-green-400"
                />
                <StatCard
                  label="Wrong"
                  value={result.wrong.toString()}
                  color="text-red-600 dark:text-red-400"
                />
                <StatCard
                  label="Unattempted"
                  value={result.unattempted.toString()}
                  color="text-gray-600 dark:text-gray-400"
                />
                <StatCard
                  label="Marked for Review"
                  value={result.markedForReview.toString()}
                  color="text-yellow-600 dark:text-yellow-400"
                />
                <StatCard
                  label="Time Taken"
                  value={formatDuration(result.totalTimeTaken)}
                  color="text-blue-600 dark:text-blue-400"
                />
                <StatCard
                  label="Avg Time/Question"
                  value={formatDuration(result.averageTimePerQuestion)}
                  color="text-blue-600 dark:text-blue-400"
                />
              </div>
            </div>

            {result.sectionPerformance.length > 1 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Section-wise Performance</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                        <th className="pb-2 font-medium">Section</th>
                        <th className="pb-2 font-medium text-right">Questions</th>
                        <th className="pb-2 font-medium text-right">Correct</th>
                        <th className="pb-2 font-medium text-right">Wrong</th>
                        <th className="pb-2 font-medium text-right">Unattempted</th>
                        <th className="pb-2 font-medium text-right">Accuracy</th>
                        <th className="pb-2 font-medium text-right">Score</th>
                        <th className="pb-2 font-medium text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {result.sectionPerformance.map(section => (
                        <tr key={section.section} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="py-3 font-medium text-gray-900 dark:text-gray-100">{section.section}</td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-400">{section.totalQuestions}</td>
                          <td className="py-3 text-right text-green-600 dark:text-green-400">{section.correct}</td>
                          <td className="py-3 text-right text-red-600 dark:text-red-400">{section.wrong}</td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-400">{section.unattempted}</td>
                          <td className="py-3 text-right" style={{ color: getAccuracyColor(section.accuracy) }}>
                            {section.accuracy.toFixed(1)}%
                          </td>
                          <td className="py-3 text-right" style={{ color: getScoreColor(section.score, section.maxScore) }}>
                            {section.score.toFixed(1)} / {section.maxScore}
                          </td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-400">{formatDuration(section.timeSpent)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {result.timeAccuracyInsights && result.timeAccuracyInsights.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Time vs Accuracy Insights</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Questions where you spent significantly more or less time than average.
                </p>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {result.timeAccuracyInsights
                    .filter(i => i.insight !== 'optimal')
                    .slice(0, 10)
                    .map(insight => (
                      <div
                        key={insight.questionId}
                        className={`p-3 rounded-lg border ${
                          insight.insight === 'rushed'
                            ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800'
                            : 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                              {insight.questionText}
                            </p>
                            <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                              <span>Time: {formatDuration(insight.timeSpent)}</span>
                              <span>Avg: {formatDuration(insight.averageTime)}</span>
                              <span className={insight.isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                                {insight.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                              </span>
                            </div>
                          </div>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            insight.insight === 'rushed'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}>
                            {insight.insight === 'rushed' ? 'Rushed' : 'Overtime'}
                          </span>
                        </div>
                      </div>
                    ))}
                  {result.timeAccuracyInsights.every(i => i.insight === 'optimal') && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                      All questions were answered within optimal time range.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Filters</h2>
              <div className="space-y-2">
                {FILTERS.map(filter => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                      activeFilter === filter
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="capitalize">{filter.replace('-', ' ')}</span>
                    <span className="ml-2 px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 rounded">
                      {filteredQuestions.length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Question Review ({filteredQuestions.length})
              </h2>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {filteredQuestions.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-4">No questions match this filter.</p>
                ) : (
                  filteredQuestions.map(qr => (
                    <QuestionReviewCard
                      key={qr.questionId}
                      question={qr}
                      isExpanded={expandedQuestions.has(qr.questionId)}
                      onToggle={() => {
                        setExpandedQuestions(prev => {
                          const next = new Set(prev);
                          if (next.has(qr.questionId)) next.delete(qr.questionId);
                          else next.add(qr.questionId);
                          return next;
                        });
                      }}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}

interface QuestionReviewCardProps {
  question: QuestionResult;
  isExpanded: boolean;
  onToggle: () => void;
}

function QuestionReviewCard({ question, isExpanded, onToggle }: QuestionReviewCardProps) {
  const isCorrect = question.isCorrect;
  const isAttempted = question.isAttempted;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between gap-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center flex-shrink-0 ${
            isCorrect
              ? 'bg-green-100 border-green-500 dark:bg-green-900/30 dark:border-green-500'
              : isAttempted
              ? 'bg-red-100 border-red-500 dark:bg-red-900/30 dark:border-red-500'
              : 'bg-gray-100 border-gray-300 dark:bg-gray-700 dark:border-gray-600'
          }`}>
            {isCorrect && (
              <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
            {isAttempted && !isCorrect && (
              <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            )}
            {!isAttempted && (
              <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
              {question.questionText}
            </p>
            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
              <span>Time: {formatDuration(question.timeSpent)}</span>
              {question.section && <span>• {question.section}</span>}
              {question.markedForReview && (
                <span className="text-yellow-600 dark:text-yellow-400">★ Marked</span>
              )}
            </div>
          </div>
        </div>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Answer</h4>
            {isAttempted ? (
              <div className="space-y-1">
                {question.userAnswer.map(idx => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded border border-gray-300 dark:border-gray-600 flex items-center justify-center text-sm font-medium">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-gray-900 dark:text-gray-100">{question.options[idx]}</span>
                    {question.correctAnswer.includes(idx) && (
                      <span className="text-green-600 dark:text-green-400 text-xs">✓ Correct</span>
                    )}
                    {!question.correctAnswer.includes(idx) && (
                      <span className="text-red-600 dark:text-red-400 text-xs">✗ Wrong</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 italic">Not attempted</p>
            )}
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Correct Answer(s)</h4>
            <div className="space-y-1">
              {question.correctAnswer.map(idx => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-green-100 border border-green-300 dark:bg-green-900/30 dark:border-green-700 flex items-center justify-center text-sm font-medium text-green-800 dark:text-green-400">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-gray-900 dark:text-gray-100">{question.options[idx]}</span>
                </div>
              ))}
            </div>
          </div>

          {question.explanation && (
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 dark:text-blue-400 mb-1">Explanation</h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">{question.explanation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}