'use client';

import { useState, useEffect } from 'react';
import { TestPaper, ExamSession, ExamResult } from '@/types';
import { getAllTestPapers, getExamSession, saveExamSession, saveExamResult, getExamResultsByTestPaper, getExamResult } from '@/lib/db';
import { createExamSession } from '@/lib/exam-engine';
import { generateExamResult } from '@/lib/analytics';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { UploadPage } from '@/components/dashboard/UploadPage';
import { ExamInterface } from '@/components/exam/ExamInterface';
import { AnalyticsDashboard } from '@/components/exam/AnalyticsDashboard';
import { Button } from '@/components/ui/Button';

type View = 'dashboard' | 'upload' | 'exam' | 'results';

export default function DashboardPage() {
  const [view, setView] = useState<View>('dashboard');
  const [selectedPaper, setSelectedPaper] = useState<TestPaper | null>(null);
  const [examSession, setExamSession] = useState<ExamSession | null>(null);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  const [examMode, setExamMode] = useState<'timed' | 'free'>('timed');
  const [checkAnswerImmediately, setCheckAnswerImmediately] = useState(false);

  const handleUploadClick = () => {
    setView('upload');
  };

  const handleStartTest = (paper: TestPaper, mode: 'timed' | 'free', options?: { checkAnswerImmediately?: boolean }) => {
    setSelectedPaper(paper);
    setExamMode(mode);
    setCheckAnswerImmediately(options?.checkAnswerImmediately || false);

    const session = createExamSession(paper, mode, { checkAnswerImmediately: options?.checkAnswerImmediately });
    setExamSession(session);
    setView('exam');
  };

  const handleViewResults = (paper: TestPaper, result: ExamResult) => {
    setSelectedPaper(paper);
    setExamResult(result);
    setView('results');
  };

  const handleReattemptIncorrect = async (paper: TestPaper) => {
    if (!examResult) return;
    const incorrectQuestions = examResult.questionResults.filter(q => q.isAttempted && !q.isCorrect);
    if (incorrectQuestions.length === 0) return;

    const newPaper: TestPaper = {
      ...paper,
      id: `reattempt-${Date.now()}`,
      name: `${paper.name} (Re-attempt)`,
      questions: paper.questions.filter(q => incorrectQuestions.some(iq => iq.questionId === q.id)),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const session = createExamSession(newPaper, 'free');
    setExamSession(session);
    setSelectedPaper(newPaper);
    setView('exam');
  };

  const handleSessionUpdate = (session: ExamSession) => {
    setExamSession(session);
    saveExamSession(session);
  };

  const handleSubmit = async (session: ExamSession) => {
    if (!selectedPaper) return;

    const result = generateExamResult(session, selectedPaper);
    await saveExamResult(result);
    setExamResult(result);
    setView('results');
  };

  const handlePause = () => {
    if (!examSession) return;
    const paused = { ...examSession, isPaused: true };
    setExamSession(paused);
    saveExamSession(paused);
  };

  const handleExit = () => {
    if (examSession && !examSession.isSubmitted) {
      const paused = { ...examSession, isPaused: true };
      saveExamSession(paused);
    }
    setExamSession(null);
    setSelectedPaper(null);
    setView('dashboard');
  };

  const handleBackToDashboard = () => {
    setExamResult(null);
    setSelectedPaper(null);
    setView('dashboard');
  };

  if (view === 'upload') {
    return (
      <UploadPage
        onTestPaperCreated={(paper) => {
          setView('dashboard');
        }}
      />
    );
  }

  if (view === 'exam' && selectedPaper && examSession) {
    return (
      <ExamInterface
        session={examSession}
        testPaper={selectedPaper}
        onSessionUpdate={handleSessionUpdate}
        onSubmit={handleSubmit}
        onPause={handlePause}
        onExit={handleExit}
      />
    );
  }

  if (view === 'results' && selectedPaper && examResult) {
    return (
      <AnalyticsDashboard
        result={examResult}
        onReattemptIncorrect={() => handleReattemptIncorrect(selectedPaper)}
        onBackToDashboard={handleBackToDashboard}
      />
    );
  }

  return (
    <Dashboard
      onUploadClick={handleUploadClick}
      onStartTest={handleStartTest}
      onViewResults={handleViewResults}
      onReattemptIncorrect={handleReattemptIncorrect}
    />
  );
}