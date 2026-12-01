'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAllTestPapers } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import { TestPaper } from '@/types';

export default function Home() {
  const router = useRouter();
  const [papers, setPapers] = useState<TestPaper[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllTestPapers().then((papersResult) => {
      setPapers(papersResult);
      setLoading(false);
    });
  }, []);

  const navigateToDashboard = () => {
    router.replace('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 animate-spin border-4 border-gray-200 dark:border-gray-700 rounded-full" />
          <p className="text-gray-600 dark:text-gray-400">Loading test library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Navigation */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">CBT Platform</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Mock Exam System</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={navigateToDashboard}>
              My Tests
            </Button>
            <Button variant="primary" size="sm" onClick={() => router.replace('/upload')}>
              Upload Paper
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-12 bg-gradient-to-br from-indigo-600 via-purple-500 to-pink-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-gray-900 dark:text-white">
                Master Your Exam
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                Personal CBT mock exam platform where users can upload question papers in JSON format and immediately save and practice them with flexible schemas, optional section tags, and explanations.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="/dashboard"
                  className="rounded-lg px-6 py-3 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                >
                  Start a New Test
                </a>
                <a
                  href="/upload"
                  className="rounded-lg px-6 py-3 text-sm font-medium text-gray-900 dark:text-gray-100 bg-white hover:bg-gray-100 hover:text-gray-800 transition-colors"
                >
                  Upload Question Paper
                </a>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="absolute right-0 top-0 w-96 h-96 bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 rounded-3xl opacity-80 blur-2xl transform -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2" />
            </div>
          </div>
        </div>
      </section>

      {/* Saved Tests Preview Section */}
      <section className="py-12 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
              Your Saved Tests
            </h2>
            <p className="text-gray-500 dark:text-gray-300">
              {papers.length} test paper(s) ready to practice
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {papers.map((paper) => (
              <div
                key={paper.id}
                className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.replace(`/dashboard?paper=${paper.id}`)}
              >
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white truncate">
                        {paper.name}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {paper.config.durationMinutes} min • {paper.questions.length} questions
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                      {paper.config.durationMinutes}min
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {paper.questions.length} questions
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {papers.length === 0 && (
              <div className="col-span-3 text-center py-8">
                <p className="text-gray-500 dark:text-gray-300 text-sm mb-4">
                  No tests yet. <a href="/upload" className="text-indigo-600 hover:text-indigo-500 font-medium">Upload your first paper</a> to get started.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Stats / Features Row */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Stat 1: Upload */}
            <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-xl p-6 border-l-4 border-indigo-600">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/20 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h3 className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-1">Upload Papers</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Drag & drop JSON or paste</p>
            </div>

            {/* Stat 2: Practice */}
            <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-6 border-l-4 border-purple-600">
              <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-sm font-medium text-purple-600 dark:text-purple-400 mb-1">Timed or Free</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Choose your mode</p>
            </div>

            {/* Stat 3: Analytics */}
            <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-6 border-l-4 border-green-600">
              <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-sm font-medium text-green-600 dark:text-green-400 mb-1">Review Results</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Detailed analytics</p>
            </div>

            {/* Stat 4: Anytime */}
            <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-xl p-6 border-l-4 border-yellow-600">
              <div className="w-12 h-12 rounded-xl bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-sm font-medium text-yellow-600 dark:text-yellow-600 mb-1">Anytime Access</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">IndexedDB persistence</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}