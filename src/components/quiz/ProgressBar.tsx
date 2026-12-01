"use client";

interface ProgressBarProps {
  current: number;
  total: number;
  answeredCount: number;
}

export default function ProgressBar({ current, total, answeredCount }: ProgressBarProps) {
  const progress = ((current + 1) / total) * 100;
  const answeredProgress = (answeredCount / total) * 100;

  return (
    <div className="w-full max-w-xs">
      <div className="flex items-center justify-between text-sm mb-2">
        <span className="text-gray-600 dark:text-gray-400">
          Question {current + 1} of {total}
        </span>
        <span className="text-gray-600 dark:text-gray-400">
          {answeredCount}/{total} answered
        </span>
      </div>
      <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mt-1">
        <div
          className="h-full bg-green-500 rounded-full transition-all duration-300"
          style={{ width: `${answeredProgress}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
        <span>Progress</span>
        <span>Answered</span>
      </div>
    </div>
  );
}