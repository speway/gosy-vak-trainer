export type Mode = "overview" | "tickets" | "cards" | "quiz" | "cases" | "oral" | "sources";

export type Ticket = {
  id: string;
  number: number;
  section: string;
  title: string;
  shortTitle: string;
  summary: string;
  keyPoints: string[];
  keywords: string[];
  oralPlan: string[];
  answer: string;
  source: string;
  sourceLevel: "preferred" | "archive";
  wordCount: number;
  estimatedMinutes: number;
  difficulty: string;
};

export type Section = {
  id: string;
  number: number;
  title: string;
  ticketRange: [number, number];
  ticketCount: number;
};

export type CaseItem = {
  id: string;
  number: number;
  title: string;
  prompt: string;
  archiveSolution: string;
  rubric: string[];
  redFlags: string[];
  status: string;
};

export type StudyContent = {
  meta: {
    title: string;
    subtitle: string;
    generatedAt: string;
    ticketCount: number;
    caseCount: number;
    sectionCount: number;
    contentNotice: string;
  };
  sections: Section[];
  tickets: Ticket[];
  cases: CaseItem[];
  sourceSummary: Record<string, number>;
};

export type SourceAudit = {
  intendedUse: string;
  grain: string;
  checks: { check: string; result: string; severity: "ok" | "low" | "high" }[];
  sources: { name: string; role: string; decision: string }[];
  openRisks: string[];
};

export type QuizOption = {
  id: "A" | "B" | "C" | "D";
  text: string;
  feedback: string;
};

export type AdvancedQuizQuestion = {
  id: string;
  section: string;
  ticketNumber: number;
  kind: string;
  difficulty: string;
  context: string;
  question: string;
  options: QuizOption[];
  correctId: QuizOption["id"];
  hint: string;
  explanation: string;
  sources: string[];
};

export type AdvancedQuizBank = {
  meta: {
    title: string;
    version: string;
    questionCount: number;
    methodology: string;
  };
  questions: AdvancedQuizQuestion[];
};

export type ProgressState = {
  oralReview?: Record<string, { checks: boolean[]; confidence: Rating }>;
  reviewAt?: Partial<Record<string, number>>;
  ratings: Record<string, 0 | 1 | 2 | 3>;
  solvedCases: string[];
  quizCorrect: number;
  quizAnswered: number;
  studyDays: string[];
};

export type Rating = 1 | 2 | 3;
export type RateTicket = (ticket: Ticket, rating: Rating) => void;
export type StudyProps = { data: StudyContent; progress: ProgressState };
