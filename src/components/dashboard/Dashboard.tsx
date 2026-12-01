'use client';

import { useState, useEffect } from 'react';
import { TestPaper, ExamResult } from '@/types';
import { getAllTestPapers, deleteTestPaper, updateTestPaperName, getExamResultsByTestPaper, exportTestPaper } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface DashboardProps {
  onUploadClick: () => void;
  onStartTest: (paper: TestPaper, mode: 'timed' | 'free', options?: { checkAnswerImmediately?: boolean }) => void;
  onViewResults: (paper: TestPaper, result: ExamResult) => void;
  onReattemptIncorrect: (paper: TestPaper) => void;
}

export function Dashboard({
  onUploadClick,
  onStartTest,
  onViewResults,
  onReattemptIncorrect,
}: DashboardProps) {
  const [testPapers, setTestPapers] = useState<TestPaper[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'created' | 'updated'>('updated');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const loadTestPapers = async () => {
    const papers = await getAllTestPapers();
    setTestPapers(papers);
  };

  useEffect(() => {
    // Use a promise to avoid synchronous setState
    loadTestPapers();
  }, []);

  const filteredPapers = testPapers
    .filter(paper =>
      paper.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      let aVal: string | number, bVal: string | number;
      switch (sortBy) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'created':
          aVal = a.createdAt;
          bVal = b.createdAt;
          break;
        default:
          aVal = a.updatedAt;
          bVal = b.updatedAt;
      }
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  const handleRename = async (paper: TestPaper) => {
    if (!renameValue.trim()) return;
    await updateTestPaperName(paper.id, renameValue.trim());
    setRenamingId(null);
    setRenameValue('');
    loadTestPapers();
  };

  const handleDelete = async (paper: TestPaper) => {
    await deleteTestPaper(paper.id);
    setDeletingId(null);
    loadTestPapers();
  };

  const handleExport = async (paper: TestPaper) => {
    const results = await getExamResultsByTestPaper(paper.id);
    const exportData = {
      ...paper,
      results,
      exportedAt: new Date().toISOString(),
    };
    // Defer the blob creation to avoid synchronous setState in effect
    setExportingId(null);
  };

  // Export paper as JSON file
  const exportPaper = async (paperId: string) => {
    const paper = testPapers.find(p => p.id === paperId);
    if (!paper) return;
    const results = await getExamResultsByTestPaper(paperId);
    if (results.length === 0) return;
    const exportData = {
      ...paper,
      results,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${paper.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getPaperStats = async (paperId: string) => {
    const results = await getExamResultsByTestPaper(paperId);
    if (results.length === 0) return null;
    const latest = results[0];
    return {
      attempts: results.length,
      bestScore: Math.max(...results.map(r => r.totalScore)),
      latestScore: latest.totalScore,
      latestAccuracy: latest.accuracy,
    };
  };

  if (testPapers.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <svg className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">No Tests Yet</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Upload your first exam paper to get started.</p>
          <Button variant="primary" size="lg" onClick={onUploadClick}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Upload Exam Paper
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Test Library</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{testPapers.length} test paper(s) saved</p>
            </div>
            <Button variant="primary" onClick={onUploadClick}>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Upload New
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative max-w-md w-full">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search tests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'created' | 'updated')}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="updated">Recently Updated</option>
                <option value="name">Name (A-Z)</option>
                <option value="created">Date Created</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                aria-label={sortOrder === 'asc' ? 'Sort descending' : 'Sort ascending'}
              >
                <svg className={`w-5 h-5 text-gray-500 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPapers.map(paper => (
            <TestPaperCard
              key={paper.id}
              paper={paper}
              onStartTest={onStartTest}
              onViewResults={onViewResults}
              onReattemptIncorrect={onReattemptIncorrect}
              onRenameClick={() => {
                setRenamingId(paper.id);
                setRenameValue(paper.name);
              }}
              onDeleteClick={() => setDeletingId(paper.id)}
              onExportClick={() => setExportingId(paper.id)}
              isRenaming={renamingId === paper.id}
              renameValue={renameValue}
              onRenameChange={setRenameValue}
              onRenameConfirm={() => handleRename(paper)}
              onRenameCancel={() => { setRenamingId(null); setRenameValue(''); }}
              isDeleting={deletingId === paper.id}
              onDeleteConfirm={() => handleDelete(paper)}
              onDeleteCancel={() => setDeletingId(null)}
              isExporting={exportingId === paper.id}
              onExportConfirm={() => handleExport(paper)}
              onExportCancel={() => setExportingId(null)}
            />
          ))}
        </div>

        {filteredPapers.length === 0 && testPapers.length > 0 && (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-gray-500 dark:text-gray-400">No tests match your search.</p>
          </div>
        )}
      </main>
    </div>
  );
}

interface TestPaperCardProps {
  paper: TestPaper;
  onStartTest: (paper: TestPaper, mode: 'timed' | 'free', options?: { checkAnswerImmediately?: boolean }) => void;
  onViewResults: (paper: TestPaper, result: any) => void;
  onReattemptIncorrect: (paper: TestPaper) => void;
  onRenameClick: () => void;
  onDeleteClick: () => void;
  onExportClick: () => void;
  isRenaming: boolean;
  renameValue: string;
  onRenameChange: (value: string) => void;
  onRenameConfirm: () => void;
  onRenameCancel: () => void;
  isDeleting: boolean;
  onDeleteConfirm: () => void;
  onDeleteCancel: () => void;
  isExporting: boolean;
  onExportConfirm: () => void;
  onExportCancel: () => void;
}

function TestPaperCard({
  paper,
  onStartTest,
  onViewResults,
  onReattemptIncorrect,
  onRenameClick,
  onDeleteClick,
  onExportClick,
  isRenaming,
  renameValue,
  onRenameChange,
  onRenameConfirm,
  onRenameCancel,
  isDeleting,
  onDeleteConfirm,
  onDeleteCancel,
  isExporting,
  onExportConfirm,
  onExportCancel,
}: TestPaperCardProps) {
  const questionCount = paper.questions.length;
  const hasSections = paper.config.sections && paper.config.sections.length > 0;
  const isMultiSelect = paper.questions.some(q => Array.isArray(q.correctAnswer));
  const hasExplanations = paper.questions.some(q => q.explanation);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          {isRenaming ? (
            <div className="flex-1 flex items-center gap-2">
              <input
                type="text"
                value={renameValue}
                onChange={(e) => onRenameChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onRenameConfirm()}
                onBlur={onRenameCancel}
                autoFocus
                className="flex-1 px-3 py-1.5 border border-blue-500 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button onClick={onRenameConfirm} className="text-blue-600 hover:text-blue-700 font-medium text-sm">Save</button>
              <button onClick={onRenameCancel} className="text-gray-500 hover:text-gray-700 font-medium text-sm">Cancel</button>
            </div>
          ) : (
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate pr-2">{paper.name}</h3>
          )}
          {!isRenaming && (
            <div className="flex items-center gap-1">
              <button
                onClick={onRenameClick}
                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-colors"
                aria-label="Rename"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={onExportClick}
                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-colors"
                aria-label="Export"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
              <button
                onClick={onDeleteClick}
                className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors"
                aria-label="Delete"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
            {questionCount} questions
          </span>
          {hasSections && (
            <span className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 rounded">
              {paper.config.sections?.length} sections
            </span>
          )}
          {isMultiSelect && (
            <span className="px-2 py-1 text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400 rounded">
              Multi-select
            </span>
          )}
          {hasExplanations && (
            <span className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 rounded">
              Explanations
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4 text-center">
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{paper.config.durationMinutes}min</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">+{paper.config.negativeMarking.correct}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Correct</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">-{paper.config.negativeMarking.wrong}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Wrong</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Created {new Date(paper.createdAt).toLocaleDateString()}</span>
          <span className="mx-1">•</span>
          <span>Updated {new Date(paper.updatedAt).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-2">
        <Button variant="primary" className="w-full" onClick={() => onStartTest(paper, 'timed')}>
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Start Timed Test
        </Button>
        <Button variant="secondary" className="w-full" onClick={() => onStartTest(paper, 'free')}>
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          Free Practice Mode
        </Button>
        <Button variant="outline" className="w-full" onClick={() => onStartTest(paper, 'free', { checkAnswerImmediately: true })}>
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Practice with Instant Check
        </Button>
      </div>

      {isDeleting && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-red-50 dark:bg-red-900/20">
          <p className="text-sm text-red-800 dark:text-red-400 mb-3">Delete "{paper.name}"? This cannot be undone.</p>
          <div className="flex gap-2">
            <Button variant="danger" size="sm" onClick={onDeleteConfirm}>Delete</Button>
            <Button variant="ghost" size="sm" onClick={onDeleteCancel}>Cancel</Button>
          </div>
        </div>
      )}

      {isExporting && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-blue-50 dark:bg-blue-900/20">
          <p className="text-sm text-blue-800 dark:text-blue-400 mb-3">Export "{paper.name}" as JSON file?</p>
          <div className="flex gap-2">
            <Button variant="primary" size="sm" onClick={onExportConfirm}>Export</Button>
            <Button variant="ghost" size="sm" onClick={onExportCancel}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}