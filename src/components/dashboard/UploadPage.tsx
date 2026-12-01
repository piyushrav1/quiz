'use client';

import { useState, useCallback } from 'react';
import { UploadedJson, ValidationError, TestPaper } from '@/types';
import { validateJson, parseFile, SAMPLE_JSON } from '@/lib/json-validator';
import { saveTestPaper, generateId } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface UploadPageProps {
  onTestPaperCreated: (paper: TestPaper) => void;
}

export function UploadPage({ onTestPaperCreated }: UploadPageProps) {
  const [step, setStep] = useState<'upload' | 'configure'>('upload');
  const [jsonData, setJsonData] = useState<UploadedJson | null>(null);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [warnings, setWarnings] = useState<ValidationError[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    examName: '',
    negativeMarkingCorrect: 2,
    negativeMarkingWrong: 0.5,
    durationMinutes: 60,
  });

  const handleFileSelect = useCallback(async (file: File) => {
    setIsLoading(true);
    const { data, errors: validationErrors } = await parseFile(file);
    setIsLoading(false);

    if (data) {
      setJsonData(data);
      setErrors(validationErrors.filter(e => e.severity === 'error'));
      setWarnings(validationErrors.filter(e => e.severity === 'warning'));
      setFormData(prev => ({
        ...prev,
        examName: data.examName || '',
        negativeMarkingCorrect: data.negativeMarking?.correct || 2,
        negativeMarkingWrong: data.negativeMarking?.wrong || 0.5,
        durationMinutes: data.durationMinutes || 60,
      }));
      setStep('configure');
    } else {
      setErrors(validationErrors);
      setWarnings([]);
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/json') {
      handleFileSelect(file);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text');
    try {
      const json = JSON.parse(text);
      const { data, errors: validationErrors } = validateJson(json);
      if (data) {
        setJsonData(data);
        setErrors(validationErrors.filter(e => e.severity === 'error'));
        setWarnings(validationErrors.filter(e => e.severity === 'warning'));
        setFormData(prev => ({
          ...prev,
          examName: data.examName || '',
          negativeMarkingCorrect: data.negativeMarking?.correct || 2,
          negativeMarkingWrong: data.negativeMarking?.wrong || 0.5,
          durationMinutes: data.durationMinutes || 60,
        }));
        setStep('configure');
      } else {
        setErrors(validationErrors);
      }
    } catch {
      setErrors([{ field: 'root', message: 'Invalid JSON in clipboard', severity: 'error' }]);
    }
  };

  const handleSave = async () => {
    if (!jsonData || errors.length > 0) return;

    const testPaper: TestPaper = {
      id: generateId(),
      name: formData.examName || jsonData.examName || 'Untitled Exam',
      config: {
        name: formData.examName || jsonData.examName || 'Untitled Exam',
        negativeMarking: {
          correct: formData.negativeMarkingCorrect,
          wrong: formData.negativeMarkingWrong,
        },
        durationMinutes: formData.durationMinutes,
        sections: jsonData.sections,
      },
      questions: jsonData.questions,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await saveTestPaper(testPaper);
    onTestPaperCreated(testPaper);
  };

  const downloadSample = () => {
    const blob = new Blob([JSON.stringify(SAMPLE_JSON, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-exam.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setStep('upload');
    setJsonData(null);
    setErrors([]);
    setWarnings([]);
    setFormData({
      examName: '',
      negativeMarkingCorrect: 2,
      negativeMarkingWrong: 0.5,
      durationMinutes: 60,
    });
  };

  if (step === 'upload') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Upload Exam Paper</h1>
            <p className="text-gray-600 dark:text-gray-400">Upload a JSON file containing your questions to create a new test.</p>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onPaste={handlePaste}
            className={`
              relative border-2 border-dashed rounded-xl p-8 text-center transition-all
              ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'}
              ${errors.length > 0 ? 'border-red-500' : ''}
            `}
          >
            <input
              type="file"
              accept=".json"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-1">Drag & drop a JSON file here, or click to browse</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">Supports flexible schemas with questions, options, correct answers, sections, and explanations</p>
            </label>
          </div>

          {errors.length > 0 && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <h4 className="font-medium text-red-800 dark:text-red-400 mb-2">Validation Errors</h4>
              <ul className="space-y-1 text-sm text-red-700 dark:text-red-300">
                {errors.map((err, idx) => (
                  <li key={idx}><strong>{err.field}:</strong> {err.message}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 space-y-3">
            <Button variant="outline" onClick={downloadSample} className="w-full">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Sample JSON Template
            </Button>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">Or paste JSON directly (Ctrl+V)</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <Button variant="ghost" size="sm" onClick={reset} className="mb-4">
            ← Back to Upload
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Configure Exam</h1>
          <p className="text-gray-600 dark:text-gray-400">Review and customize your exam settings before saving.</p>
        </div>

        {warnings.length > 0 && (
          <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <h4 className="font-medium text-yellow-800 dark:text-yellow-400 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Warnings
            </h4>
            <ul className="space-y-1 text-sm text-yellow-700 dark:text-yellow-300">
              {warnings.map((err, idx) => (
                <li key={idx}><strong>{err.field}:</strong> {err.message}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Exam Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Exam Name"
                value={formData.examName}
                onChange={(e) => setFormData(prev => ({ ...prev, examName: e.target.value }))}
                placeholder="Enter exam name"
              />
              <Input
                label="Duration (minutes)"
                type="number"
                value={formData.durationMinutes}
                onChange={(e) => setFormData(prev => ({ ...prev, durationMinutes: parseInt(e.target.value) || 0 }))}
                min="1"
                max="480"
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Negative Marking</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Marks for Correct Answer"
                type="number"
                value={formData.negativeMarkingCorrect}
                onChange={(e) => setFormData(prev => ({ ...prev, negativeMarkingCorrect: parseFloat(e.target.value) || 0 }))}
                min="0"
                step="0.1"
                helperText="Points awarded for each correct answer"
              />
              <Input
                label="Marks Deducted for Wrong Answer"
                type="number"
                value={formData.negativeMarkingWrong}
                onChange={(e) => setFormData(prev => ({ ...prev, negativeMarkingWrong: parseFloat(e.target.value) || 0 }))}
                min="0"
                step="0.1"
                helperText="Points deducted for each incorrect answer"
              />
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Questions Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{jsonData?.questions.length || 0}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Questions</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {jsonData?.questions.filter(q => Array.isArray(q.correctAnswer)).length || 0}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Multi-select</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {jsonData?.questions.filter(q => !Array.isArray(q.correctAnswer)).length || 0}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Single-select</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {jsonData?.questions.filter(q => q.explanation).length || 0}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">With Explanations</p>
              </div>
            </div>

            {jsonData?.sections && jsonData.sections.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Sections</h4>
                <div className="flex flex-wrap gap-2">
                  {jsonData.sections.map((section, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 text-sm rounded-full">
                      {section.name} ({section.questions.length} questions)
                      {section.durationMinutes && ` - ${section.durationMinutes}min`}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex gap-3 justify-end">
          <Button variant="outline" onClick={reset}>Back</Button>
          <Button variant="primary" onClick={handleSave} disabled={errors.length > 0 || isLoading}>
            {isLoading ? 'Saving...' : 'Save Exam'}
          </Button>
        </div>
      </div>
    </div>
  );
}