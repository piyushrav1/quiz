'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-500 to-pink-500 flex items-center justify-center">
      <div className="text-center">
        {/* Floating logo/emblem */}
        <div className="w-20 h-20 mx-auto mb-8 rounded-3xl bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 flex items-center justify-center border-4 border-white/20 shadow-2xl shadow-indigo-500/20">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7zM12 4v16m8-8H4" />
          </svg>
        </div>

        {/* Main heading */}
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-white mb-4">
          CBT Quiz Platform
        </h1>

        {/* Subheading */}
        <p className="text-lg sm:text-xl text-white/80 max-w-xl mx-auto mb-8 leading-relaxed">
          Prepare, practice, and perform your best with personalized mock exams.
        </p>

        {/* Feature highlights - desktop only */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          <div className="group bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
            <div className="w-12 h-12 group-hover:w-16 group-hover:h-16 group-hover:bg-white/20 transition-all duration-300 rounded-xl flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-1">Upload Papers</h3>
            <p className="text-xs text-white/40">Drag & drop JSON files or paste directly</p>
          </div>

          <div className="group bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
            <div className="w-12 h-12 group-hover:w-16 group-hover:h-16 group-hover:bg-white/20 transition-all duration-300 rounded-xl flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-1">Timed or Free</h3>
            <p className="text-xs text-white/40">Choose Timed Mode with auto-submit or Free Practice with stopwatch</p>
          </div>

          <div className="group bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
            <div className="w-12 h-12 group-hover:w-16 group-hover:h-16 group-hover:bg-white/20 transition-all duration-300 rounded-xl flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-1">Review Analytics</h3>
            <p className="text-xs text-white/40">Detailed insights, section breakdown, time vs accuracy</p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/dashboard"
            className="rounded-xl px-8 py-3 sm:px-10 sm:py-4 font-semibold text-black bg-white hover:bg-indigo-100 hover:text-indigo-800 transition-all duration-300 shadow-lg shadow-indigo-500/20"
          >
            Start Your First Test
          </a>
          <svg className="w-5 h-5 mt-0 sm:mt-0 -mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 11-4-4m4 4a2 2 0 104-4m-6 7l6-6m6 6l-6 6" />
          </svg>
        </div>

        {/* Decorative bottom elements */}
        <div className="mt-16 text-center text-white/30 text-xs uppercase tracking-wider">
          <p>v2.0 • Personal CBT Platform</p>
        </div>
      </div>
    </div>
  );
}