import { OralMindMap } from "./OralMindMap";
import { CommissionSimulator } from "./CommissionSimulator";
import { useEntrance } from "@/hooks/use-entrance";
import { shuffled } from "@/lib/trainer-utils";
import * as React from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { StudyProps, Ticket, Rating } from "@/lib/trainer-types";
import { SectionSelect, RatingButtons } from "./StudyControls";

function formatTimer(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

type OralProps = StudyProps & {
  initialTicket: Ticket | null;
  onRate: (ticket: Ticket, rating: Rating, checks: boolean[]) => void;
  onOpenTicket: (ticket: Ticket) => void;
};

export function OralView({ data, initialTicket, ...props }: OralProps) {
  const [section, setSection] = React.useState("all");
  const [status, setStatus] = React.useState("all");
  const [selected, setSelected] = React.useState(initialTicket ?? data.tickets[0]);
  const [plans, setPlans] = React.useState<Record<string, string>>({});
  const pool = data.tickets.filter(
    (t) =>
      (section === "all" || section === t.section) &&
      (status === "all" || !props.progress.ratings[t.id]),
  );
  const ticket = pool.includes(selected) ? selected : pool[0];
  function randomize() {
    const others = pool.filter((t) => t !== ticket);
    if (others.length) setSelected(shuffled(others)[0]);
  }
  return (
    <>
      <div className="oral-filters">
        <SectionSelect sections={data.sections} value={section} onChange={setSection} />
        <select
          aria-label="Статус билета"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">Любой статус</option>
          <option value="new">Только неизученные</option>
        </select>
        <select
          aria-label="Выбрать билет"
          disabled={!ticket}
          value={ticket?.id ?? ""}
          onChange={(e) => setSelected(pool.find((t) => t.id === e.target.value) ?? ticket)}
        >
          {pool.map((t) => (
            <option key={t.id} value={t.id}>
              {t.number}. {t.shortTitle || t.title}
            </option>
          ))}
        </select>
        <Button variant="outline" disabled={pool.length < 2} onClick={randomize}>
          <Shuffle />
          Случайный билет
        </Button>
      </div>
      {ticket ? (
        <>
          <Rehearsal
            {...props}
            key={ticket.id}
            ticket={ticket}
            plan={plans[ticket.id] ?? ""}
            onPlan={(text) => setPlans({ ...plans, [ticket.id]: text })}
          />
          <OralMindMap key={"map" + ticket.id} ticket={ticket} />
          <CommissionSimulator
            data={data}
            onOpenTicket={props.onOpenTicket}
            onSelectTicket={(t) => setSelected(t)}
          />
        </>
      ) : (
        <div className="empty-state">
          Неизученных билетов нет
          <Button variant="outline" onClick={() => setStatus("all")}>
            Все статусы
          </Button>
        </div>
      )}
    </>
  );
}

function Rehearsal({
  ticket,
  progress,
  onRate,
  onOpenTicket,
  plan,
  onPlan,
}: Omit<OralProps, "data" | "initialTicket"> & {
  ticket: Ticket;
  plan: string;
  onPlan: (text: string) => void;
}) {
  const [preset, setPreset] = React.useState(900);
  const [duration, setDuration] = React.useState(900);
  const [secondsLeft, setSecondsLeft] = React.useState(900);
  const [running, setRunning] = React.useState(false);
  const [showPlan, setShowPlan] = React.useState(false);
  const review = progress.oralReview?.[ticket.id];
  const [checks, setChecks] = React.useState(review?.checks ?? [false, false, false]);

  const arc = useEntrance<SVGCircleElement>(0);
  const activelyRunning = running && secondsLeft > 0;
  const deadline = React.useRef(0);
  React.useEffect(() => {
    if (!activelyRunning) return;
    const interval = window.setInterval(
      () => setSecondsLeft(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))),
      250,
    );
    return () => window.clearInterval(interval);
  }, [activelyRunning]);
  function toggleTimer() {
    if (!running) deadline.current = Date.now() + secondsLeft * 1000;
    setRunning(!running);
  }
  const resetTimer = (nextDuration = preset) => {
    setRunning(false);
    setDuration(nextDuration);
    setSecondsLeft(nextDuration);
  };

  const checklist = ["Введение и тезис", "Теоретическая база / авторы", "Методика и вывод"];

  function extendTimer() {
    if (activelyRunning) deadline.current += 120000;
    else setRunning(false);
    setDuration(duration + 120);
    setSecondsLeft(secondsLeft + 120);
  }

  const completion = checks.filter(Boolean).length;
  const rating = review?.confidence ?? 0;

  return (
    <section className="oral-layout">
      <article className="oral-stage">
        <div className="oral-stage-head">
          <div>
            <p className="eyebrow">Билет № {ticket.number}</p>
            <span>{ticket.section}</span>
          </div>
          <div className="oral-stage-actions">
            <Button variant="outline" onClick={() => onOpenTicket(ticket)}>
              <BookOpen />
              Открыть конспект
            </Button>
          </div>
        </div>

        <h2>{ticket.title}</h2>
        <div className="timer-panel">
          <div className={`timer-digits ${secondsLeft === 0 ? "is-finished" : ""}`}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="55" stroke="var(--border)" />
              <circle
                ref={arc}
                cx="60"
                cy="60"
                r="55"
                pathLength="100"
                stroke="var(--primary)"
                strokeDasharray="100"
                strokeDashoffset={100 * (1 - secondsLeft / duration)}
              />
            </svg>
            {formatTimer(secondsLeft)}
          </div>
          <div className="timer-presets" role="group" aria-label="Продолжительность ответа">
            {[90, 180, 300, 900].map((value) => (
              <button
                type="button"
                className={preset === value ? "is-active" : ""}
                key={value}
                aria-pressed={preset === value}
                onClick={() => {
                  setPreset(value);
                  resetTimer(value);
                }}
              >
                {value / 60 === 1.5 ? "1:30" : `${value / 60}:00`}
              </button>
            ))}
          </div>
          <div className="timer-actions">
            <Button variant="outline" onClick={extendTimer}>
              +2 мин
            </Button>
            <Button
              className="action-primary timer-main-button"
              onClick={toggleTimer}
              disabled={secondsLeft === 0}
            >
              {activelyRunning ? <Pause /> : <Play />}
              {activelyRunning
                ? "Пауза"
                : secondsLeft === 0
                  ? "Время вышло"
                  : secondsLeft === duration
                    ? "Начать ответ"
                    : "Продолжить"}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => resetTimer()}
              aria-label="Сбросить таймер"
            >
              <RotateCcw />
            </Button>
          </div>
        </div>
        <div role="status">
          {secondsLeft === 0 && (
            <p className="timer-end">Время вышло. Завершите ответ и сверьтесь с планом.</p>
          )}
        </div>
        <label className="draft">
          Мой план на время репетиции
          <textarea
            rows={4}
            placeholder="Определение, авторы, пример, вывод…"
            value={plan}
            onChange={(e) => onPlan(e.target.value)}
          />
        </label>
        <button
          aria-expanded={showPlan}
          className="plan-reveal"
          type="button"
          onClick={() => setShowPlan((value) => !value)}
        >
          <ListChecks />
          <span>{showPlan ? "Скрыть план" : "Показать план после ответа"}</span>
          <ChevronRight className={showPlan ? "is-open" : ""} />
        </button>
        {showPlan ? (
          <ol className="oral-plan-list">
            {ticket.oralPlan.map((item, index) => (
              <li key={`${ticket.id}-rehearsal-${index}`}>
                <span>{index + 1}</span>
                {item}
              </li>
            ))}
          </ol>
        ) : null}
      </article>

      <aside className="oral-review">
        <div>
          <p className="eyebrow">Самопроверка</p>
          <h2>{completion}/3 пункта</h2>
          <Progress aria-label="Пункты самопроверки" value={(completion / 3) * 100} />
        </div>
        <div className="oral-checklist">
          {checklist.map((item, index) => (
            <button
              type="button"
              key={item}
              aria-pressed={checks[index]}
              className={checks[index] ? "is-checked" : ""}
              onClick={() =>
                setChecks((current) =>
                  current.map((value, itemIndex) => (itemIndex === index ? !value : value)),
                )
              }
            >
              <span>{checks[index] ? <Check /> : null}</span>
              {item}
            </button>
          ))}
        </div>
        <div className="oral-rating">
          <span>Уверенность по чек-листу</span>
          <small>
            Выберите оценку, чтобы сохранить отмеченные пункты и обновить статус билета.
          </small>
          <RatingButtons rating={rating} onRate={(value) => onRate(ticket, value, checks)} />
        </div>
      </aside>
    </section>
  );
}
