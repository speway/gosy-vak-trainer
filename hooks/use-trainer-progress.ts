import * as React from "react";
import type { ProgressState, Ticket } from "@/lib/trainer-types";

const STORAGE_KEY = "examarium-progress-v1";

const EMPTY_PROGRESS: ProgressState = {
  ratings: {},
  solvedCases: [],
  quizCorrect: 0,
  quizAnswered: 0,
  studyDays: [],
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function markStudyDay(progress: ProgressState) {
  const today = todayKey();
  if (progress.studyDays.includes(today)) return progress.studyDays;
  return [...progress.studyDays.slice(-59), today];
}

const PROGRESS_EVENT = "examarium-progress-change";

function parseProgressSnapshot(raw: string | null): ProgressState {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      oralReview: parsed.oralReview ?? {},
      reviewAt: parsed.reviewAt ?? {},
      ratings: parsed.ratings ?? {},
      solvedCases: Array.isArray(parsed.solvedCases) ? parsed.solvedCases : [],
      quizCorrect: Number(parsed.quizCorrect) || 0,
      quizAnswered: Number(parsed.quizAnswered) || 0,
      studyDays: Array.isArray(parsed.studyDays) ? parsed.studyDays : [],
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function subscribeToProgress(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PROGRESS_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PROGRESS_EVENT, onStoreChange);
  };
}

function getProgressSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function useTrainerProgress() {
  const [saveError, setSaveError] = React.useState(false);
  const progressSnapshot = React.useSyncExternalStore(
    subscribeToProgress,
    getProgressSnapshot,
    () => "",
  );
  const progress = React.useMemo(() => parseProgressSnapshot(progressSnapshot), [progressSnapshot]);
  const saveProgress = React.useCallback((updater: (current: ProgressState) => ProgressState) => {
    try {
      const current = parseProgressSnapshot(window.localStorage.getItem(STORAGE_KEY));
      const next = updater(current);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PROGRESS_EVENT));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, []);

  const rateTicket = React.useCallback(
    (ticket: Ticket, rating: 1 | 2 | 3, checks?: boolean[]) => {
      saveProgress((current) => ({
        ...current,
        oralReview: checks
          ? { ...current.oralReview, [ticket.id]: { checks, confidence: rating } }
          : current.oralReview,
        reviewAt: {
          ...current.reviewAt,
          [ticket.id]: rating === 3 ? undefined : Date.now() + (rating === 1 ? 1 : 3) * 86400000,
        },
        ratings: { ...current.ratings, [ticket.id]: rating },
        studyDays: markStudyDay(current),
      }));
    },
    [saveProgress],
  );

  const toggleSolvedCase = React.useCallback(
    (caseId: string) => {
      saveProgress((current) => {
        const solved = current.solvedCases.includes(caseId);
        return {
          ...current,
          solvedCases: solved
            ? current.solvedCases.filter((id) => id !== caseId)
            : [...current.solvedCases, caseId],
          studyDays: markStudyDay(current),
        };
      });
    },
    [saveProgress],
  );

  const recordQuizAnswer = React.useCallback(
    (correct: boolean) => {
      saveProgress((current) => ({
        ...current,
        quizCorrect: current.quizCorrect + (correct ? 1 : 0),
        quizAnswered: current.quizAnswered + 1,
        studyDays: markStudyDay(current),
      }));
    },
    [saveProgress],
  );

  return { progress, rateTicket, toggleSolvedCase, recordQuizAnswer, saveError };
}
