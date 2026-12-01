import { Question, UploadedJson, ValidationError, ExamConfig, SectionConfig } from '@/types';

export const SAMPLE_JSON = {
  examName: "Sample Mock Test",
  negativeMarking: { correct: 2, wrong: 0.5 },
  durationMinutes: 60,
  sections: [
    { name: "Mathematics", durationMinutes: 30, questions: [] },
    { name: "Physics", durationMinutes: 30, questions: [] }
  ],
  questions: [
    {
      id: "q1",
      text: "What is the derivative of x²?",
      options: ["2x", "x²", "2x²", "x"],
      correctAnswer: 0,
      explanation: "Using power rule: d/dx(x^n) = n*x^(n-1), so d/dx(x²) = 2x",
      section: "Mathematics",
      marks: 2,
      negativeMarks: 0.5
    },
    {
      id: "q2",
      text: "Which of the following is a prime number?",
      options: ["4", "6", "7", "9"],
      correctAnswer: 2,
      explanation: "7 is only divisible by 1 and itself",
      section: "Mathematics",
      marks: 2,
      negativeMarks: 0.5
    },
    {
      id: "q3",
      text: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Madrid"],
      correctAnswer: 2,
      explanation: "Paris is the capital and largest city of France",
      section: "General Knowledge",
      marks: 1,
      negativeMarks: 0.25
    },
    {
      id: "q4",
      text: "Select all that apply: Which are programming languages?",
      options: ["Python", "HTML", "JavaScript", "CSS"],
      correctAnswer: [0, 2],
      explanation: "Python and JavaScript are programming languages; HTML and CSS are markup/styling languages",
      section: "Computer Science",
      marks: 2,
      negativeMarks: 0.5
    }
  ]
};

export function validateJson(json: unknown): { data: UploadedJson | null; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (!json || typeof json !== 'object') {
    errors.push({ field: 'root', message: 'Invalid JSON: must be an object', severity: 'error' });
    return { data: null, errors };
  }

  const obj = json as Record<string, unknown>;

  if (!obj.questions || !Array.isArray(obj.questions)) {
    errors.push({ field: 'questions', message: 'Missing or invalid "questions" array', severity: 'error' });
    return { data: null, errors };
  }

  if (obj.questions.length === 0) {
    errors.push({ field: 'questions', message: 'At least one question is required', severity: 'error' });
  }

  const questions: Question[] = [];
  const seenIds = new Set<string>();

  obj.questions.forEach((q, idx) => {
    if (!q || typeof q !== 'object') {
      errors.push({ field: `questions[${idx}]`, message: 'Question must be an object', severity: 'error' });
      return;
    }

    const question = q as Record<string, unknown>;

    if (!question.id || typeof question.id !== 'string') {
      errors.push({ field: `questions[${idx}].id`, message: 'Question must have a string "id"', severity: 'error' });
    } else if (seenIds.has(question.id)) {
      errors.push({ field: `questions[${idx}].id`, message: `Duplicate question id: "${question.id}"`, severity: 'error' });
    } else {
      seenIds.add(question.id);
    }

    if (!question.text || typeof question.text !== 'string') {
      errors.push({ field: `questions[${idx}].text`, message: 'Question must have a string "text"', severity: 'error' });
    }

    if (!question.options || !Array.isArray(question.options) || question.options.length < 2) {
      errors.push({ field: `questions[${idx}].options`, message: 'Question must have at least 2 options in an array', severity: 'error' });
    } else {
      question.options.forEach((opt, oIdx) => {
        if (typeof opt !== 'string') {
          errors.push({ field: `questions[${idx}].options[${oIdx}]`, message: 'All options must be strings', severity: 'error' });
        }
      });
    }

    const correctAnswer = question.correctAnswer;
    if (correctAnswer === undefined || correctAnswer === null) {
      errors.push({ field: `questions[${idx}].correctAnswer`, message: 'Question must have a "correctAnswer"', severity: 'error' });
    } else if (Array.isArray(correctAnswer)) {
      if (correctAnswer.length === 0) {
        errors.push({ field: `questions[${idx}].correctAnswer`, message: 'correctAnswer array cannot be empty', severity: 'error' });
      } else {
        correctAnswer.forEach((ans, aIdx) => {
          if (typeof ans !== 'number' || ans < 0 || ans >= (question.options as string[])?.length) {
            errors.push({ field: `questions[${idx}].correctAnswer[${aIdx}]`, message: `Invalid answer index: ${ans}`, severity: 'error' });
          }
        });
      }
    } else if (typeof correctAnswer !== 'number' || correctAnswer < 0 || correctAnswer >= (question.options as string[])?.length) {
      errors.push({ field: `questions[${idx}].correctAnswer`, message: `Invalid answer index: ${correctAnswer}`, severity: 'error' });
    }

    if (question.explanation !== undefined && typeof question.explanation !== 'string') {
      errors.push({ field: `questions[${idx}].explanation`, message: 'Explanation must be a string', severity: 'warning' });
    }

    if (question.section !== undefined && typeof question.section !== 'string') {
      errors.push({ field: `questions[${idx}].section`, message: 'Section must be a string', severity: 'warning' });
    }

    if (question.marks !== undefined && (typeof question.marks !== 'number' || question.marks < 0)) {
      errors.push({ field: `questions[${idx}].marks`, message: 'Marks must be a positive number', severity: 'warning' });
    }

    if (question.negativeMarks !== undefined && (typeof question.negativeMarks !== 'number' || question.negativeMarks < 0)) {
      errors.push({ field: `questions[${idx}].negativeMarks`, message: 'Negative marks must be a positive number', severity: 'warning' });
    }

    questions.push({
      id: question.id as string,
      text: question.text as string,
      options: question.options as string[],
      correctAnswer: correctAnswer as number | number[],
      explanation: question.explanation as string | undefined,
      section: question.section as string | undefined,
      marks: question.marks as number | undefined,
      negativeMarks: question.negativeMarks as number | undefined,
    });
  });

  const config: ExamConfig = {
    name: (obj.examName as string) || 'Untitled Exam',
    negativeMarking: { correct: 2, wrong: 0.5 },
    durationMinutes: 60,
  };

  if (obj.negativeMarking && typeof obj.negativeMarking === 'object') {
    const nm = obj.negativeMarking as Record<string, unknown>;
    if (typeof nm.correct === 'number' && typeof nm.wrong === 'number') {
      config.negativeMarking = { correct: nm.correct, wrong: nm.wrong };
    } else {
      errors.push({ field: 'negativeMarking', message: 'negativeMarking must have numeric "correct" and "wrong" properties', severity: 'warning' });
    }
  }

  if (typeof obj.durationMinutes === 'number' && obj.durationMinutes > 0) {
    config.durationMinutes = obj.durationMinutes;
  } else if (obj.durationMinutes !== undefined) {
    errors.push({ field: 'durationMinutes', message: 'Duration must be a positive number', severity: 'warning' });
  }

  if (obj.sections && Array.isArray(obj.sections)) {
    config.sections = obj.sections.map((s, idx) => {
      const section = s as Record<string, unknown>;
      return {
        name: (section.name as string) || `Section ${idx + 1}`,
        durationMinutes: typeof section.durationMinutes === 'number' ? section.durationMinutes : undefined,
        questions: Array.isArray(section.questions) ? section.questions.filter(q => typeof q === 'string') : [],
      };
    });
  }

  const data: UploadedJson = {
    examName: config.name,
    negativeMarking: config.negativeMarking,
    durationMinutes: config.durationMinutes,
    sections: config.sections,
    questions,
  };

  return { data, errors };
}

export function parseFile(file: File): Promise<{ data: UploadedJson | null; errors: ValidationError[] }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        resolve(validateJson(json));
      } catch {
        resolve({ data: null, errors: [{ field: 'root', message: 'Invalid JSON format', severity: 'error' }] });
      }
    };
    reader.onerror = () => {
      resolve({ data: null, errors: [{ field: 'root', message: 'Failed to read file', severity: 'error' }] });
    };
    reader.readAsText(file);
  });
}