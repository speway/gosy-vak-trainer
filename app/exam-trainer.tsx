"use client";

import { MotionConfig } from "motion/react";
import { MasteryToast } from "@/components/trainer/MasteryToast";
import { useReviewQueue } from "@/hooks/use-review-queue";
import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarProvider, Sidebar, SidebarInset } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import type { Mode, StudyContent, SourceAudit, AdvancedQuizBank, Ticket } from "@/lib/trainer-types";
import { useTrainerProgress } from "@/hooks/use-trainer-progress";
import { useExamTools } from "@/hooks/use-exam-tools";
import {
  TrainerNavigation,
  MobileNavigation,
  PageHeading,
} from "@/components/trainer/TrainerNavigation";
import { OverviewView } from "@/components/trainer/OverviewView";
import { TicketsView } from "@/components/trainer/TicketsView";
import { TicketDialog } from "@/components/trainer/TicketDialog";
import { CardsView } from "@/components/trainer/CardsView";
import { QuizView } from "@/components/trainer/QuizView";
import { CasesView } from "@/components/trainer/CasesView";
import { OralView } from "@/components/trainer/OralView";
import { SourcesView } from "@/components/trainer/SourcesView";
function LoadingScreen() {
  return (
    <div className="loading-shell" aria-live="polite">
      <div className="loading-topline">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-9 w-28" />
      </div>
      <div className="loading-grid">
        <Skeleton className="h-60 rounded-[28px]" />
        <Skeleton className="h-60 rounded-[28px]" />
        <Skeleton className="h-60 rounded-[28px]" />
      </div>
      <span className="sr-only">Загружаем учебные материалы</span>
    </div>
  );
}

export default function ExamTrainer() {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.22, ease: "easeOut" }}>
      <Trainer />
    </MotionConfig>
  );
}

function Trainer() {
  const [mastery, setMastery] = React.useState(0);

  const [data, setData] = React.useState<StudyContent | null>(null);
  const [audit, setAudit] = React.useState<SourceAudit | null>(null);
  const [quizBank, setQuizBank] = React.useState<AdvancedQuizBank | null>(null);
  const [loadError, setLoadError] = React.useState(false);
  const [mode, setMode] = React.useState<Mode>("overview");

  const router = useRouter();
  const { progress, rateTicket, toggleSolvedCase, recordQuizAnswer, saveError } = useTrainerProgress();
  function ratePractice(...args: Parameters<typeof rateTicket>) {
    rateTicket(...args);
    if (args[1] === 3) setMastery((count) => count + 1);
  }
  const [section, setSection] = React.useState("all");
  const [startTicket, setStartTicket] = React.useState<Ticket | null>(null);
  const [selectedTicket, setSelectedTicket] = React.useState<Ticket | null>(null);
  const [sequence, setSequence] = React.useState<Ticket[] | null>(null);
  const changeMode = React.useCallback((next: Mode, ticket: Ticket | null = null, filter = "all") => {
    setStartTicket(ticket);
    setSection(filter);
    setSelectedTicket(null);
    setSequence(null);
    setMode(next);
  }, []);
  useExamTools(data, progress, changeMode, setSelectedTicket);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!document.querySelector('[role="dialog"]'))
        document.getElementById("study")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [mode, startTicket]);

  React.useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/data/study-content.json").then((response) => {
        if (!response.ok) throw new Error("content");
        return response.json() as Promise<StudyContent>;
      }),
      fetch("/data/source-audit.json").then((response) => {
        if (!response.ok) throw new Error("audit");
        return response.json() as Promise<SourceAudit>;
      }),
      fetch("/data/advanced-quiz.json").then((response) => {
        if (!response.ok) throw new Error("quiz");
        return response.json() as Promise<AdvancedQuizBank>;
      }),
    ])
      .then(([content, sourceAudit, advancedQuiz]) => {
        if (!active) return;
        setData(content);
        setAudit(sourceAudit);
        setQuizBank(advancedQuiz);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const isDue = useReviewQueue(progress);
  const dueCount = data
    ? data.tickets.filter((ticket) => !progress.ratings[ticket.id] || isDue(ticket.id)).length
    : 0;
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  if (loadError) {
    return (
      <main className="fatal-state">
        <AlertTriangle />
        <h1>Материалы не загрузились</h1>
        <p>Обновите страницу. Если ошибка повторится, проверьте доступ к учебным материалам.</p>
        <Button onClick={() => window.location.reload()}>
          <RefreshCw />
          Обновить
        </Button>
      </main>
    );
  }

  return (
    <SidebarProvider defaultOpen style={{ "--sidebar-width-icon": "4rem" } as React.CSSProperties}>
      <a className="skip" href="#study">
        К учебному материалу
      </a>
      <Sidebar variant="sidebar" collapsible="icon" className="app-sidebar">
        <TrainerNavigation
          mode={mode}
          onModeChange={changeMode}
          counts={{ due: dueCount, cases: data ? data.cases.length - progress.solvedCases.length : 0 }}
          onLogout={handleLogout}
        />
      </Sidebar>
      <SidebarInset className="app-main">
        <MobileNavigation mode={mode} onModeChange={changeMode} />
        <div id="study" tabIndex={-1} className="app-content">
          {saveError && <p role="alert">Не удалось сохранить прогресс в этом браузере.</p>}
          {!data || !quizBank ? (
            <LoadingScreen />
          ) : (
            <>
              <PageHeading mode={mode} />
              {mode === "overview" && (
                <OverviewView
                  data={data}
                  progress={progress}
                  onModeChange={changeMode}
                  onOpenTicket={setSelectedTicket}
                />
              )}
              {mode === "tickets" && (
                <TicketsView
                  data={data}
                  initialSection={section}
                  progress={progress}
                  onOpenTicket={(ticket, list) => {
                    setSequence(list);
                    setSelectedTicket(ticket);
                  }}
                />
              )}
              {mode === "cards" && (
                <CardsView
                  data={data}
                  progress={progress}
                  onRate={ratePractice}
                  initialTicket={startTicket}
                />
              )}
              {mode === "quiz" && (
                <QuizView data={data} bank={quizBank} progress={progress} onAnswer={recordQuizAnswer} />
              )}
              {mode === "cases" && (
                <CasesView data={data} progress={progress} onToggleSolved={toggleSolvedCase} />
              )}
              {mode === "oral" && (
                <OralView
                  key={startTicket?.id}
                  initialTicket={startTicket}
                  data={data}
                  progress={progress}
                  onRate={ratePractice}
                  onOpenTicket={setSelectedTicket}
                />
              )}
              {mode === "sources" && <SourcesView data={data} audit={audit} />}
            </>
          )}
        </div>
      </SidebarInset>
      {data && selectedTicket && (
        <TicketDialog
          ticket={selectedTicket}
          tickets={sequence ?? data.tickets}
          onSelect={setSelectedTicket}
          onPractice={(target) => changeMode(target, selectedTicket)}
          rating={progress.ratings[selectedTicket.id] ?? 0}
          onRate={(rating) => rateTicket(selectedTicket, rating)}
        />
      )}
      {mastery > 0 && <MasteryToast key={mastery} />}
    </SidebarProvider>
  );
}
