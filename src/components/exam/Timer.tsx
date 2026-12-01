'use client';

import { useEffect, useState } from 'react';
import { formatTime } from '@/lib/exam-engine';

interface TimerProps {
  timeRemaining: number;
  isPaused?: boolean;
  isWarning?: boolean;
  isCritical?: boolean;
  showSeconds?: boolean;
  className?: string;
}

export function Timer({
  timeRemaining,
  isPaused = false,
  isWarning = false,
  isCritical = false,
  showSeconds = true,
  className = '',
}: TimerProps) {
  const [displayTime, setDisplayTime] = useState(timeRemaining);

  useEffect(() => {
    setDisplayTime(timeRemaining);
  }, [timeRemaining]);

  const isLowTime = timeRemaining <= 300;
  const isVeryLowTime = timeRemaining <= 60;

  return (
    <div
      className={`
        inline-flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-semibold transition-all
        ${isCritical
          ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 animate-pulse'
          : isWarning
          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
          : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'}
        ${isPaused ? 'opacity-70' : ''}
        ${className}
      `}
      role="timer"
      aria-live={isCritical || isWarning ? 'assertive' : 'polite'}
      aria-label={`Time remaining: ${formatTime(timeRemaining)}`}
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{formatTime(displayTime)}</span>
      {isPaused && (
        <span className="text-sm animate-pulse">PAUSED</span>
      )}
    </div>
  );
}

interface SectionTimerProps {
  sectionName: string;
  timeRemaining: number | null;
  isActive: boolean;
  className?: string;
}

export function SectionTimer({ sectionName, timeRemaining, isActive, className = '' }: SectionTimerProps) {
  if (timeRemaining === null) return null;

  const isLowTime = timeRemaining <= 300;
  const isVeryLowTime = timeRemaining <= 60;

  return (
    <div
      className={`
        flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
        ${isActive ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}
        ${isVeryLowTime ? 'animate-pulse bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : ''}
        ${isLowTime && !isVeryLowTime ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : ''}
        ${className}
      `}
    >
      <span className="font-mono">{formatTime(timeRemaining)}</span>
      <span>{sectionName}</span>
      {isActive && <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse" />}
    </div>
  );
}

interface ElapsedTimerProps {
  elapsedSeconds: number;
  className?: string;
}

export function ElapsedTimer({ elapsedSeconds, className = '' }: ElapsedTimerProps) {
  const [displayTime, setDisplayTime] = useState(elapsedSeconds);

  useEffect(() => {
    setDisplayTime(elapsedSeconds);
  }, [elapsedSeconds]);

  return (
    <div
      className={`
        inline-flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-semibold
        bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400
        ${className}
      `}
      role="timer"
      aria-live="polite"
      aria-label={`Elapsed time: ${formatTime(elapsedSeconds)}`}
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{formatTime(displayTime)}</span>
    </div>
  );
}