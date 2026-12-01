# CBT Quiz Platform

A personal Computer-Based Test (CBT) mock exam platform built with **Next.js 16 (App Router)**, **TypeScript**, and **Tailwind CSS**. Upload question papers in JSON format, practice in timed or free mode, and get comprehensive analytics.

## Features

### 📁 Test Library Management
- **Upload JSON exams** with drag-and-drop or paste
- **Live schema validation** with detailed error/warning messages
- **Downloadable sample template** for quick start
- **Search, sort, rename, export, delete** saved papers
- All data persists locally in **IndexedDB** (no server needed)

### ⚙️ Flexible Exam Configuration
- Custom exam name
- Configurable negative marking (e.g., +2 correct, -0.5 wrong)
- Default duration with optional per-section timers
- Section support for organized question groups

### 🎯 Two Practice Modes
| Mode | Features |
|------|----------|
| **Timed Mode** | Countdown timer, auto-submit on expiry, per-section timers, pause/resume |
| **Free Practice** | Upward elapsed stopwatch, optional "Check Answer Immediately" toggle |

### 🖥️ Real-Exam Interface
- **Question Palette Sidebar** — color-coded status: Answered (green), Not Answered (gray), Marked for Review (yellow), Answered & Marked (blue)
- **Keyboard Shortcuts** — `1-9`/`A-H` select options, `N`/`P` next/previous, `M` mark for review
- **Per-question time tracking** — pauses when switching, accumulates on revisit
- **Distraction-free** full-screen layout

### 📊 Comprehensive Analytics
- **Summary**: Total score, accuracy %, correct/wrong/unattempted counts, time taken, avg time/question
- **Section-wise breakdown** with scores and timing
- **Time vs Accuracy insights** — flags rushed (<30% avg time) and overtime (>250% avg time) questions
- **Question Review** with filters (All, Correct, Incorrect, Unattempted, Marked)
- **Re-attempt incorrect questions** as a custom mini-quiz

## Quick Start

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) — redirects to `/dashboard`.

## JSON Format

See the **Download Sample JSON Template** button on the upload page, or use this structure:

```json
{
  "examName": "My Mock Test",
  "negativeMarking": { "correct": 2, "wrong": 0.5 },
  "durationMinutes": 60,
  "sections": [
    { "name": "Math", "durationMinutes": 30, "questions": [] }
  ],
  "questions": [
    {
      "id": "q1",
      "text": "What is 2+2?",
      "options": ["3", "4", "5", "6"],
      "correctAnswer": 1,
      "explanation": "2+2=4",
      "section": "Math",
      "marks": 2,
      "negativeMarks": 0.5
    },
    {
      "id": "q2",
      "text": "Select all primes",
      "options": ["2", "4", "5", "6"],
      "correctAnswer": [0, 2],
      "section": "Math"
    }
  ]
}
```

- `correctAnswer`: **number** (index) for single-choice, **number[]** for multi-select
- All fields optional except `id`, `text`, `options`, `correctAnswer`
- Per-question `marks`/`negativeMarks` override exam-level settings

## Tech Stack

- **Framework**: Next.js 16 (App Router, React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Storage**: IndexedDB via `idb`
- **Validation**: Custom JSON schema validator

## Project Structure

```
src/
├── app/
│   ├── dashboard/       # Main dashboard & exam pages
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home (redirects to dashboard)
├── components/
│   ├── dashboard/       # Dashboard & Upload components
│   ├── exam/            # Exam UI (Palette, Timer, Interface, Analytics)
│   └── ui/              # Reusable UI (Button, Input)
├── lib/
│   ├── db.ts            # IndexedDB operations
│   ├── exam-engine.ts   # Exam logic (navigation, scoring, timing)
│   ├── analytics.ts     # Result computation & insights
│   └── json-validator.ts # JSON parsing & validation
└── types/
    └── index.ts         # TypeScript interfaces
```

## License

MIT
