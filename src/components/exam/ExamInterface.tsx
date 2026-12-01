'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { ExamSession, TestPaper, Question } from '@/types';
import { goToQuestion, selectOption, toggleMarkForReview, submitExam, pauseExam, resumeExam, calculateTimeRemaining, formatTime, calculateSectionTimeRemaining } from '@/lib/exam-engine';
import { QuestionPalette } from './QuestionPalette';
import { Timer, SectionTimer, ElapsedTimer } from './Timer';
import { Button } from '@/components/ui/Button';

interface ExamInterfaceProps {
  session: ExamSession;
  testPaper: TestPaper;
  onSessionUpdate: (session: ExamSession) => void;
  onSubmit: (session: ExamSession) => void;
  onPause: () => void;
  onExit: () => void;
}

export function ExamInterface({
  session,
  testPaper,
  onSessionUpdate,
  onSubmit,
  onPause,
  onExit,
}: ExamInterfaceProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(session.currentQuestionIndex);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showPauseOverlay, setShowPauseOverlay] = useState(false);
  const questionRef = useRef<HTMLDivElement>(null);

  const currentQuestion = testPaper.questions[currentQuestionIndex];
  const isMultiSelect = Array.isArray(currentQuestion?.correctAnswer);
  const userAnswer = currentQuestion ? session.answers[currentQuestion.id] : null;
  const timeRemaining = calculateTimeRemaining(session);
  const isWarning = timeRemaining <= 300 && timeRemaining > 60;
  const isCritical = timeRemaining <= 60;

  const sectionTimers = testPaper.config.sections
    ?.map(section => ({
      name: section.name,
      timeRemaining: section.durationMinutes ? calculateSectionTimeRemaining(session, section.name) : null,
      isActive: section.durationMinutes ? currentQuestion?.section === section.name : false,
    }))
    .filter(s => s.timeRemaining !== null) || [];

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (showSubmitConfirm || showPauseOverlay) return;

    switch (e.key.toLowerCase()) {
      case 'n':
        e.preventDefault();
        if (currentQuestionIndex < testPaper.questions.length - 1) {
          const newSession = goToQuestion(session, currentQuestionIndex + 1, testPaper);
          onSessionUpdate(newSession);
          setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
        break;
      case 'p':
        e.preventDefault();
        if (currentQuestionIndex > 0) {
          const newSession = goToQuestion(session, currentQuestionIndex - 1, testPaper);
          onSessionUpdate(newSession);
          setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
        break;
      case 'm':
        e.preventDefault();
        if (currentQuestion) {
          const newSession = toggleMarkForReview(session, currentQuestion.id);
          onSessionUpdate(newSession);
        }
        break;
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
        if (currentQuestion) {
          const optionIndex = parseInt(e.key) - 1;
          if (optionIndex < currentQuestion.options.length) {
            const newSession = selectOption(session, currentQuestion.id, optionIndex, isMultiSelect);
            onSessionUpdate(newSession);
          }
        }
        break;
      case 'a':
      case 'b':
      case 'c':
      case 'd':
      case 'e':
      case 'f':
      case 'g':
      case 'h':
        if (currentQuestion) {
          const optionIndex = e.key.charCodeAt(0) - 'a'.charCodeAt(0);
          if (optionIndex < currentQuestion.options.length) {
            const newSession = selectOption(session, currentQuestion.id, optionIndex, isMultiSelect);
            onSessionUpdate(newSession);
          }
        }
        break;
      case 'escape':
        if (!session.isPaused) {
          onPause();
          setShowPauseOverlay(true);
        }
        break;
    }
  }, [session, testPaper, currentQuestionIndex, currentQuestion, isMultiSelect, onSessionUpdate, onPause, showSubmitConfirm, showPauseOverlay]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    setCurrentQuestionIndex(session.currentQuestionIndex);
  }, [session.currentQuestionIndex]);

  const handleOptionClick = (optionIndex: number) => {
    if (!currentQuestion) return;
    const newSession = selectOption(session, currentQuestion.id, optionIndex, isMultiSelect);
    onSessionUpdate(newSession);
  };

  const handleMarkReview = () => {
    if (!currentQuestion) return;
    const newSession = toggleMarkForReview(session, currentQuestion.id);
    onSessionUpdate(newSession);
  };

  const handleNext = () => {
    if (currentQuestionIndex < testPaper.questions.length - 1) {
      const newSession = goToQuestion(session, currentQuestionIndex + 1, testPaper);
      onSessionUpdate(newSession);
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      const newSession = goToQuestion(session, currentQuestionIndex - 1, testPaper);
      onSessionUpdate(newSession);
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = () => {
    const newSession = submitExam(session);
    onSessionUpdate(newSession);
    onSubmit(newSession);
  };

  const handlePaletteQuestionClick = (index: number) => {
    const newSession = goToQuestion(session, index, testPaper);
    onSessionUpdate(newSession);
    setCurrentQuestionIndex(index);
  };

  if (!currentQuestion) {
    return <div className="flex-1 flex items-center justify-center">Loading question...</div>;
  }

  return (
    <div className="flex-1 flex flex-col h-full" ref={questionRef}>
      <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onExit} className="lg:hidden">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate max-w-xs">
              {testPaper.name}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Question {currentQuestionIndex + 1} of {testPaper.questions.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {session.mode === 'timed' ? (
            <Timer
              timeRemaining={timeRemaining}
              isPaused={session.isPaused}
              isWarning={isWarning}
              isCritical={isCritical}
            />
          ) : (
            <ElapsedTimer elapsedSeconds={Math.floor((Date.now() - session.startTime) / 1000)} />
          )}

          {sectionTimers.length > 0 && (
            <div className="flex items-center gap-2">
              {sectionTimers.map(st => (
                <SectionTimer
                  key={st.name}
                  sectionName={st.name}
                  timeRemaining={st.timeRemaining}
                  isActive={st.isActive}
                />
              ))}
            </div>
          )}

          {!session.isSubmitted && (
            <>
              <Button variant="outline" size="sm" onClick={onPause}>
                {session.isPaused ? 'Resume' : 'Pause'}
              </Button>
              <Button variant="primary" size="sm" onClick={() => setShowSubmitConfirm(true)}>
                Submit
              </Button>
            </>
          )}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="max-w-3xl mx-auto">
            {currentQuestion.section && (
              <span className="inline-block px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full mb-4">
                {currentQuestion.section}
              </span>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <p className="text-lg text-gray-900 dark:text-gray-100 leading-relaxed whitespace-pre-wrap">
                {currentQuestion.text}
              </p>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label="Answer options">
              {currentQuestion.options.map((option, index) => {
                const isSelected = userAnswer?.selectedOptions.includes(index) || false;
                const isCorrect = session.checkAnswerImmediately &&
                  session.isSubmitted &&
                  (Array.isArray(currentQuestion.correctAnswer)
                    ? currentQuestion.correctAnswer.includes(index)
                    : currentQuestion.correctAnswer === index);
                const isWrong = session.checkAnswerImmediately &&
                  session.isSubmitted &&
                  isSelected &&
                  !(Array.isArray(currentQuestion.correctAnswer)
                    ? currentQuestion.correctAnswer.includes(index)
                    : currentQuestion.correctAnswer === index);

                return (
                  <button
                    key={index}
                    onClick={() => handleOptionClick(index)}
                    className={`
                      w-full p-4 rounded-lg border-2 text-left transition-all
                      ${isSelected
                        ? 'bg-blue-50 border-blue-500 dark:bg-blue-900/30 dark:border-blue-500'
                        : 'bg-gray-50 border-gray-200 hover:border-gray-300 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-gray-600'}
                      ${isCorrect ? 'bg-green-50 border-green-500 dark:bg-green-900/30 dark:border-green-500' : ''}
                      ${isWrong ? 'bg-red-50 border-red-500 dark:bg-red-900/30 dark:border-red-500' : ''}
                    `}
                    role="radio"
                    aria-checked={isSelected}
                    disabled={session.isSubmitted}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`
                        w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0
                        ${isSelected
                          ? 'border-blue-500 bg-blue-500'
                          : isCorrect
                          ? 'border-green-500 bg-green-500'
                          : isWrong
                          ? 'border-red-500 bg-red-500'
                          : 'border-gray-300 dark:border-gray-600'}
                      `}>
                        {isSelected && (
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                        {isCorrect && !isSelected && (
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                        {isWrong && (
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <span className="flex-1 text-gray-900 dark:text-gray-100">{option}</span>
                      <kbd className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded text-gray-500 dark:text-gray-400 font-mono">
                        {index < 9 ? index + 1 : String.fromCharCode(97 + index - 9).toUpperCase()}
                      </kbd>
                    </div>
                  </button>
                );
              })}
            </div>

            {session.checkAnswerImmediately && session.isSubmitted && currentQuestion.explanation && (
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <h4 className="font-medium text-blue-800 dark:text-blue-400 mb-2">Explanation</h4>
                <p className="text-blue-700 dark:text-blue-300">{currentQuestion.explanation}</p>
              </div>
            )}

            {userAnswer?.markedForReview && (
              <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-center gap-2">
                <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <span className="text-yellow-800 dark:text-yellow-400 text-sm">Marked for Review</span>
              </div>
            )}
          </div>
        </main>

        <aside className="hidden lg:block w-72 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 overflow-y-auto">
          <QuestionPalette
            session={session}
            testPaper={testPaper}
            onQuestionClick={handlePaletteQuestionClick}
            currentQuestionIndex={currentQuestionIndex}
          />
        </aside>
      </div>

      <footer className="px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 sticky bottom-0 z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkReview}
              className={userAnswer?.markedForReview ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : ''}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
              Mark for Review
            </Button>

            <Button variant="outline" size="sm" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
              Previous
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleNext} disabled={currentQuestionIndex === testPaper.questions.length - 1}>
              Next
            </Button>
            {!session.isSubmitted && (
              <Button variant="primary" size="sm" onClick={() => setShowSubmitConfirm(true)}>
                Submit Test
              </Button>
            )}
          </div>
        </div>
      </footer>

      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="submit-dialog-title">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full shadow-xl">
            <h2 id="submit-dialog-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Submit Test?</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              You have answered {Object.values(session.answers).filter((a) => a.selectedOptions.length > 0).length} out of {testPaper.questions.length} questions.
              {Object.values(session.answers).some((a) => a.markedForReview) && ` ${Object.values(session.answers).filter((a) => a.markedForReview).length} marked for review.`}
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowSubmitConfirm(false)}>Cancel</Button>
              <Button variant="danger" onClick={handleSubmit}>Submit & Finish</Button>
            </div>
          </div>
        </div>
      )}

      {showPauseOverlay && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="pause-dialog-title">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full shadow-xl text-center">
            <h2 id="pause-dialog-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Test Paused</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Timer is paused. Resume when ready.</p>
            <div className="flex gap-3 justify-center">
              <Button variant="primary" onClick={() => {
                const newSession = resumeExam(session);
                onSessionUpdate(newSession);
                setShowPauseOverlay(false);
              }}>Resume Test</Button>
            </div>
          </div>
        </div>
      )}

      {session.isPaused && !showPauseOverlay && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="pause-overlay-title">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full shadow-xl text-center">
            <h2 id="pause-overlay-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Test Paused</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Press Resume to continue.</p>
            <Button variant="primary" onClick={() => {
              const newSession = resumeExam(session);
              onSessionUpdate(newSession);
            }}>Resume Test</Button>
          </div>
        </div>
      )}
    </div>
  );
}