import { RetentionSummary } from "./RetentionCurve";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useReviewQueue } from "@/hooks/use-review-queue";
import * as React from "react";
import { Brain, ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { StudyProps, Ticket, RateTicket, Rating } from "@/lib/trainer-types";
import { shuffled } from "@/lib/trainer-utils";
import { RatingButtons, SectionSelect, SeriesTitle } from "./StudyControls";

export function CardsView({
  data,
  progress,
  onRate,
  initialTicket,
}: StudyProps & { onRate: RateTicket; initialTicket: Ticket | null }) {
  const reduced = useReducedMotion();
  const [section, setSection] = React.useState("all");
  const [filter, setFilter] = React.useState("all");
  const isDue = useReviewQueue(progress);
  const [session, setSession] = React.useState<Record<string, Rating>>({});
  const [deck, setDeck] = React.useState(() =>
    [...data.tickets].sort((a, b) => (progress.ratings[a.id] ?? 0) - (progress.ratings[b.id] ?? 0)),
  );
  const [current, setCurrent] = React.useState<Ticket | null>(initialTicket);
  const [revealed, setRevealed] = React.useState(false);
  const stage = React.useRef<HTMLElement>(null);
  const queue = deck.filter((t) => {
    const score = progress.ratings[t.id] ?? 0;
    return (
      (section === "all" || t.section === section) &&
      (filter === "all" || (filter === "due" ? score === 0 || isDue(t.id) : score === 0))
    );
  });
  const index = current ? Math.max(0, queue.indexOf(current)) : 0;
  const ticket = queue[index];
  const completed = queue.filter((item) => progress.ratings[item.id] === 3).length;
  function move(offset: number) {
    setCurrent(queue[(index + offset + queue.length) % queue.length]);
    setRevealed(false);
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "start" });
  }
  function rateCurrent(score: Rating) {
    if (!ticket || !revealed) return;
    setSession((previous) => ({ ...previous, [ticket.id]: score }));
    onRate(ticket, score);
    move(1);
  }
  function reset() {
    setCurrent(null);
    setRevealed(false);
  }
  function handle(event: KeyboardEvent) {
    if (!ticket) return;
    if (event.code === "Space") {
      if (event.target instanceof Element && event.target.closest("button,[role=button],a")) return;
      event.preventDefault();
      setRevealed((value) => !value);
    }
    if (revealed && /^[123]$/.test(event.key)) {
      event.preventDefault();
      rateCurrent(Number(event.key) as Rating);
    }
  }

  return (
    <section className="cards-layout">
      <aside className="study-control-card">
        <RetentionSummary
          known={data.tickets.filter((t) => progress.ratings[t.id] === 3).length}
          learning={data.tickets.filter((t) => [1, 2].includes(progress.ratings[t.id])).length}
          due={data.tickets.filter((t) => isDue(t.id)).length}
          total={data.tickets.length}
        />
        <p className="eyebrow">Колода</p>
        <SeriesTitle hint="Пробел — перевернуть · 1 / 2 / 3 — оценить" onKey={handle}>
          {ticket ? `Карточка ${index + 1} из ${queue.length}` : "Колода пуста"}
        </SeriesTitle>
        <span className="session-count">
          Освоено за сессию · {Object.values(session).filter((score) => score === 3).length}
        </span>
        <SectionSelect
          sections={data.sections}
          value={section}
          onChange={(value) => {
            setSection(value);
            reset();
          }}
        />
        <select
          aria-label="Фильтр колоды"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            reset();
          }}
        >
          <option value="all">Все карточки</option>
          <option value="due">К повторению и новые</option>
          <option value="new">Только неизученные</option>
        </select>
        <Button
          variant="outline"
          disabled={queue.length < 2}
          onClick={() => {
            const next = shuffled(queue);
            if (next[0] === ticket) next.reverse();
            setDeck([...next, ...deck.filter((item) => !queue.includes(item))]);
            reset();
          }}
        >
          <Shuffle />
          Перемешать колоду
        </Button>
        {filter === "all" && (
          <div className="deck-progress">
            <div>
              <span>Освоено</span>
              <strong>
                {completed}/{queue.length}
              </strong>
            </div>
            <Progress aria-label="Освоено в колоде" value={(completed / queue.length) * 100} />
          </div>
        )}
      </aside>
      {ticket ? (
        <article
          ref={stage}
          tabIndex={-1}
          aria-label={"Билет " + ticket.number}
          className="flashcard"
        >
          <div className="flashcard-topline">
            <span>Билет {String(ticket.number).padStart(2, "0")}</span>
            <Badge variant="outline">{ticket.difficulty}</Badge>
          </div>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              className="flip-stage"
              key={ticket.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, rotateY: revealed && !reduced ? 180 : 0 }}
              exit={{ opacity: 0 }}
              style={{ transformPerspective: 1400 }}
              transition={{
                opacity: { duration: reduced ? 0.08 : 0.18 },
                rotateY: reduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 380, damping: 32 },
              }}
            >
              <div className="flashcard-front" inert={revealed}>
                <p>{ticket.section}</p>
                <h2>{ticket.title}</h2>
                <div className="recall-prompt">
                  <Brain />
                  <span>
                    Вспомните определение, авторов концепции, 3–5 ключевых тезисов и практический
                    пример.
                  </span>
                </div>
              </div>
              <div className="flashcard-back" inert={!revealed}>
                <p className="flashcard-summary">{ticket.summary}</p>
                <ol>
                  {ticket.keyPoints.slice(0, 5).map((point, pointIndex) => (
                    <li key={`${ticket.id}-card-${pointIndex}`}>
                      <span>{pointIndex + 1}</span>
                      {point}
                    </li>
                  ))}
                </ol>
              </div>
            </motion.div>
          </AnimatePresence>
          {revealed && (
            <Button
              variant="ghost"
              onClick={() => {
                setRevealed(false);
                stage.current?.focus({ preventScroll: true });
              }}
            >
              Вернуться к вопросу
            </Button>
          )}
          <div className="flashcard-footer">
            <Button
              variant="ghost"
              size="icon"
              disabled={queue.length < 2}
              onClick={() => move(-1)}
              aria-label="Предыдущая карточка"
            >
              <ChevronLeft />
            </Button>
            {revealed ? (
              <RatingButtons onRate={rateCurrent} />
            ) : (
              <Button
                onClick={() => {
                  setRevealed(true);
                  stage.current?.focus({ preventScroll: true });
                }}
              >
                Показать ответ
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              disabled={queue.length < 2}
              onClick={() => move(1)}
              aria-label="Следующая карточка"
            >
              <ChevronRight />
            </Button>
          </div>
        </article>
      ) : (
        <div className="empty-state">
          <h2>По этим условиям карточек нет</h2>
          <Button
            variant="outline"
            onClick={() => {
              setFilter("all");
              setSection("all");
              reset();
            }}
          >
            Все карточки
          </Button>
        </div>
      )}
    </section>
  );
}
