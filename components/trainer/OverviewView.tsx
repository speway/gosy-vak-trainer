import { ReadinessTrace } from "./ReadinessTrace";
import { RetentionCurve } from "./RetentionCurve";
import { AuthorCompass } from "./AuthorCompass";
import { ExamCountdown } from "./ExamCountdown";
import { TheoryDuelMatrix } from "./TheoryDuelMatrix";
import { useEntrance } from "@/hooks/use-entrance";
import { AnimatePresence, motion } from "motion/react";
import { useReviewQueue } from "@/hooks/use-review-queue";
import Image from "next/image";
import column from "@/app/ionic.svg";
import { ArrowRight, Brain, ChevronRight, Clock, Layers, Mic, Puzzle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Mode, Ticket, StudyProps } from "@/lib/trainer-types";

const modes = [
  { id: "cards", icon: Layers, label: "Карточки", detail: "Вспомнить тезисы" },
  { id: "quiz", icon: Brain, label: "Экспертный тест", detail: "Проверить знания" },
  { id: "cases", icon: Puzzle, label: "Кейсы", detail: "Разобрать ситуацию" },
  { id: "oral", icon: Mic, label: "Устный ответ", detail: "Ответить на время" },
] as const;

function lastWeek(days: string[]) {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - 6 + i);
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      label: date.toLocaleDateString("ru", { weekday: "short", timeZone: "UTC" }),
      active: days.includes(key),
    };
  });
}

export function OverviewView({
  data,
  progress,
  onModeChange,
  onOpenTicket,
}: StudyProps & {
  onModeChange: (mode: Mode, ticket?: Ticket | null, section?: string) => void;
  onOpenTicket: (ticket: Ticket) => void;
}) {
  const known = data.tickets.filter((ticket) => progress.ratings[ticket.id] === 3).length;
  const learning = data.tickets.filter((ticket) => {
    const rating = progress.ratings[ticket.id] ?? 0;
    return rating > 0 && rating < 3;
  }).length;
  const isDue = useReviewQueue(progress);
  const due = data.tickets
    .filter((ticket) => isDue(ticket.id))
    .sort((a, b) => (progress.reviewAt?.[a.id] ?? 0) - (progress.reviewAt?.[b.id] ?? 0));
  const nextTicket =
    due[0] ?? data.tickets.find((ticket) => !progress.ratings[ticket.id]) ?? data.tickets[0];
  const heroTitle =
    nextTicket.shortTitle &&
    nextTicket.title.startsWith(nextTicket.shortTitle) &&
    nextTicket.title.length > nextTicket.shortTitle.length &&
    !/[\s.,;!?—-]/.test(nextTicket.title[nextTicket.shortTitle.length])
      ? nextTicket.title
      : nextTicket.shortTitle || nextTicket.title;
  const percentage = Math.round((known / data.tickets.length) * 100);
  const quizAccuracy = progress.quizAnswered
    ? Math.round((progress.quizCorrect / progress.quizAnswered) * 100)
    : 0;

  const week = lastWeek(progress.studyDays);
  const ring = useEntrance<SVGCircleElement>(100 - percentage);
  return (
    <AnimatePresence>
      <motion.div
        key="overview"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="overview-stack"
      >
        <div className="overview-lead">
          <section className="today-card">
            <Image
              className="column-art"
              src={column}
              alt=""
              unoptimized
              loading="eager"
              width={310}
              height={300}
            />
            <div className="today-copy">
              <div className="ticket-kicker">
                <span>Билет № {String(nextTicket.number).padStart(2, "0")}</span>
                <Clock />
                {nextTicket.estimatedMinutes} мин
              </div>
              <h2>{heroTitle}</h2>
              <p>{nextTicket.section}</p>
              <div className="hero-actions">
                <Button onClick={() => onOpenTicket(nextTicket)}>
                  Открыть билет <ArrowRight />
                </Button>
                <Button variant="ghost" onClick={() => onModeChange("cards", nextTicket)}>
                  <Layers />К карточкам
                </Button>
              </div>
            </div>
          </section>
          <section className="progress-card">
            <div className="progress-title">
              <h2>Мой прогресс</h2>
              <strong className="mastery-ring">
                <svg viewBox="0 0 66 66" fill="none" strokeWidth="6" aria-hidden>
                  <circle cx="33" cy="33" r="30" stroke="var(--border)" />
                  <circle
                    ref={ring}
                    cx="33"
                    cy="33"
                    r="30"
                    pathLength="100"
                    stroke="var(--green)"
                    strokeDasharray="100"
                    strokeDashoffset={100 - percentage}
                  />
                </svg>
                <span>{percentage}%</span>
              </strong>
            </div>

            <div className="metrics-row">
              <div className="metric-box">
                <strong>
                  {known}
                  <small> / {data.tickets.length}</small>
                </strong>
                Освоено
              </div>
              <div className="metric-box">
                <strong>{learning}</strong>В работе
              </div>
              <div
                className="metric-box"
                title={`Верно ${progress.quizCorrect} из ${progress.quizAnswered}`}
              >
                <strong>{progress.quizAnswered ? quizAccuracy + "%" : "—"}</strong>Точность
              </div>
            </div>
            <div className="week-title">
              Дни занятий <b>{week.filter((d) => d.active).length} из 7</b>
            </div>
            <ol className="week">
              {week.map((d) => (
                <li key={d.key} className={d.active ? "studied" : ""} title={d.key}>
                  {d.label}
                  <span className="sr-only">{d.active ? " — было занятие" : " — без занятий"}</span>
                </li>
              ))}
            </ol>
            <div className="week-title">
              Что повторить сегодня <b>{due.length}</b>
            </div>
            {due.length ? (
              <div className="review-list">
                {due.map((ticket) => (
                  <button key={ticket.id} onClick={() => onModeChange("cards", ticket)}>
                    № {ticket.number} · {ticket.shortTitle || ticket.title}
                  </button>
                ))}
              </div>
            ) : (
              <small>На сегодня повторений нет</small>
            )}
          </section>
        </div>
        <div className="study-insights">
          <RetentionCurve
            known={known}
            learning={learning}
            due={due.length}
            total={data.tickets.length}
          />
          <ReadinessTrace
            data={data}
            progress={progress}
            due={due.length}
            onModeChange={onModeChange}
          />
        </div>
        <ExamCountdown known={known} total={data.tickets.length} due={due.length} />
        <AuthorCompass tickets={data.tickets} onOpenTicket={onOpenTicket} />
        <TheoryDuelMatrix tickets={data.tickets} onOpenTicket={onOpenTicket} />
        <section>
          <h2>Режимы тренировки</h2>
          <div className="mode-cards">
            {modes.map(({ icon: Icon, id, label, detail }) => (
              <button key={id} className="mode-card" onClick={() => onModeChange(id)}>
                <Icon />
                <strong>{label}</strong>
                <span>{detail}</span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </section>
        <section className="section-map" aria-labelledby="section-map-title">
          <div className="section-heading-row">
            <div>
              <h2 id="section-map-title">Разделы программы</h2>
            </div>
            <Button variant="ghost" onClick={() => onModeChange("tickets")}>
              Все билеты
              <ArrowRight />
            </Button>
          </div>
          <div className="section-grid">
            {data.sections.map((section) => {
              const sectionTickets = data.tickets.filter(
                (ticket) => ticket.section === section.title,
              );
              const sectionKnown = sectionTickets.filter(
                (ticket) => progress.ratings[ticket.id] === 3,
              ).length;
              const value = Math.round((sectionKnown / sectionTickets.length) * 100);
              return (
                <button
                  type="button"
                  className="section-card"
                  key={section.id}
                  onClick={() => onModeChange("tickets", null, section.title)}
                >
                  <span className="section-number">{String(section.number).padStart(2, "0")}</span>
                  <span className="section-card-body">
                    <strong>{section.title}</strong>
                    <span>
                      {section.ticketCount === 1
                        ? "Билет " + section.ticketRange[0]
                        : `Билеты ${section.ticketRange[0]}–${section.ticketRange[1]}`}{" "}
                      · {sectionKnown}/{section.ticketCount} освоено
                    </span>
                    <Progress
                      value={value}
                      aria-label={`Прогресс раздела ${value}%`}
                      className="section-progress-bar"
                    />
                  </span>
                  <ChevronRight />
                </button>
              );
            })}
          </div>
        </section>
      </motion.div>
    </AnimatePresence>
  );
}
