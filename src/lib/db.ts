import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { TestPaper, ExamSession, ExamResult } from '@/types';

interface QuizDB extends DBSchema {
  testPapers: {
    key: string;
    value: TestPaper;
    indexes: { 'by-name': string; 'by-created': number };
  };
  examSessions: {
    key: string;
    value: ExamSession;
    indexes: { 'by-testpaper': string; 'by-date': number };
  };
  examResults: {
    key: string;
    value: ExamResult;
    indexes: { 'by-testpaper': string; 'by-date': number };
  };
}

let dbPromise: Promise<IDBPDatabase<QuizDB>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<QuizDB>('cbt-quiz-db', 1, {
      upgrade(db) {
        const testPapers = db.createObjectStore('testPapers', { keyPath: 'id' });
        testPapers.createIndex('by-name', 'name');
        testPapers.createIndex('by-created', 'createdAt');

        const examSessions = db.createObjectStore('examSessions', { keyPath: 'id' });
        examSessions.createIndex('by-testpaper', 'testPaperId');
        examSessions.createIndex('by-date', 'startTime');

        const examResults = db.createObjectStore('examResults', { keyPath: 'id' });
        examResults.createIndex('by-testpaper', 'testPaperId');
        examResults.createIndex('by-date', 'submittedAt');
      },
    });
  }
  return dbPromise;
}

export async function saveTestPaper(paper: TestPaper): Promise<void> {
  const db = await getDB();
  await db.put('testPapers', paper);
}

export async function getTestPaper(id: string): Promise<TestPaper | undefined> {
  const db = await getDB();
  return db.get('testPapers', id);
}

export async function getAllTestPapers(): Promise<TestPaper[]> {
  const db = await getDB();
  return db.getAllFromIndex('testPapers', 'by-created');
}

export async function deleteTestPaper(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('testPapers', id);
}

export async function updateTestPaperName(id: string, name: string): Promise<void> {
  const db = await getDB();
  const paper = await db.get('testPapers', id);
  if (paper) {
    paper.name = name;
    paper.updatedAt = Date.now();
    await db.put('testPapers', paper);
  }
}

export async function saveExamSession(session: ExamSession): Promise<void> {
  const db = await getDB();
  await db.put('examSessions', session);
}

export async function getExamSession(id: string): Promise<ExamSession | undefined> {
  const db = await getDB();
  return db.get('examSessions', id);
}

export async function getExamSessionsByTestPaper(testPaperId: string): Promise<ExamSession[]> {
  const db = await getDB();
  return db.getAllFromIndex('examSessions', 'by-testpaper', testPaperId);
}

export async function saveExamResult(result: ExamResult): Promise<void> {
  const db = await getDB();
  await db.put('examResults', result);
}

export async function getExamResult(id: string): Promise<ExamResult | undefined> {
  const db = await getDB();
  return db.get('examResults', id);
}

export async function getExamResultsByTestPaper(testPaperId: string): Promise<ExamResult[]> {
  const db = await getDB();
  return db.getAllFromIndex('examResults', 'by-testpaper', testPaperId);
}

export async function getAllExamResults(): Promise<ExamResult[]> {
  const db = await getDB();
  return db.getAllFromIndex('examResults', 'by-date');
}

export async function deleteExamResult(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('examResults', id);
}

export async function exportTestPaper(id: string): Promise<string> {
  const db = await getDB();
  const paper = await db.get('testPapers', id);
  const results = await db.getAllFromIndex('examResults', 'by-testpaper', id);
  const sessions = await db.getAllFromIndex('examSessions', 'by-testpaper', id);

  const exportData = {
    paper,
    results,
    sessions,
    exportedAt: Date.now(),
  };

  return JSON.stringify(exportData, null, 2);
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}