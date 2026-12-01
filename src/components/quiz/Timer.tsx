"use client";

interface TimerProps {
  timeRemaining: number;
  onTimeUp: () => void;
  isActive: boolean;
}

export default function Timer({ timeRemaining, onTimeUp, isActive }: TimerProps) {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;

  const isWarning = timeRemaining <= 60;
  const isCritical = timeRemaining <= 30;

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-semibold transition-colors ${
        isCritical
          ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 animate-pulse"
          : isWarning
          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
          : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      }`}
      role="timer"
      aria-live="polite"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{minutes.toString().padStart(2, "0")}:{seconds.toString().padStart(2, "0")}</span>
      {isActive && timeRemaining > 0 && (
        <span className="text-sm opacity-70">remaining</span>
      )}
    </div>
  );
}