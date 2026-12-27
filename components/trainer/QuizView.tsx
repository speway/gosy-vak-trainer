import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Info,
  Shuffle,
  Trophy,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import type { StudyProps, AdvancedQuizBank, QuizOption } from "@/lib/trainer-types";
import { shuffled } from "@/lib/trainer-utils";
import { SectionSelect, SeriesTitle } from "./StudyControls";

export function QuizView({
  data,
  bank,
  progress,
  onAnswer,
}: StudyProps & { bank: AdvancedQuizBank; onAnswer: (correct: boolean) => void }) {
  const [section, setSection] = React.useState("all");
  const [pool, setPool] = React.useState(bank.questions);
  const [questionIndex, setIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, QuizOption["id"]>>({});
  const [showHint, setShowHint] = React.useState(false);
  const stage = React.useRef<HTMLElement>(null);
  const question = pool[questionIndex];
  const selected = answers[question?.id];
  const answered = !!selected;
  const selectedCorrect = selected === question?.correctId;

  const sessionAnswered = Object.keys(answers).length;
  const sessionCorrect = pool.filter((q) => answers[q.id] === q.correctId).length;
  function start(value: string, mix = false) {
    const items = bank.questions.filter((q) => value === "all" || value === q.section);
    const batch = mix ? shuffled(items) : items;
    if (mix && batch[0] === question) batch.reverse();
    setSection(value);
    setPool(batch);
    setIndex(0);
    setAnswers({});
    setShowHint(false);
  }
  function choose(id: QuizOption["id"]) {
    if (answered) return;
    setAnswers({ ...answers, [question.id]: id });
    onAnswer(id === question.correctId);
    stage.current?.focus({ preventScroll: true });
  }
  function jump(i: number) {
    setIndex(i);
    setShowHint(false);
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "start" });
  }
  function next() {
    if (sessionAnswered === pool.length) {
      start(section, true);
      jump(0);
      return;
    }
    let i = (questionIndex + 1) % pool.length;
    while (answers[pool[i].id]) i = (i + 1) % pool.length;
    jump(i);
  }
  function handle(e: KeyboardEvent) {
    if (!question) return;
    if (!answered && /^[1-4]$/.test(e.key)) {
      e.preventDefault();
      choose(question.options[Number(e.key) - 1].id);
    }
    if (answered && (e.key === "ArrowRight" || e.key === "Enter")) {
      if (e.key === "Enter" && e.target instanceof Element && e.target.closest("button,a,summary"))
        return;
      e.preventDefault();
      next();
    }
  }

  return (
    <section className="quiz-layout">
      <aside className="study-control-card">
        <p className="eyebrow">Результат серии</p>
        <SeriesTitle hint="1–4 — ответ, Enter или → — далее" onKey={handle}>
          Верно {sessionCorrect} из {sessionAnswered}
        </SeriesTitle>
        <SectionSelect
          sections={data.sections}
          value={section}
          onChange={(value) => start(value)}
        />
        <select
          aria-label="Перейти к заданию"
          value={questionIndex}
          onChange={(e) => jump(Number(e.target.value))}
        >
          {pool.map((q, i) => (
            <option key={q.id} value={i}>
              {i + 1}. {q.kind}
              {answers[q.id] ? " · пройдено" : ""}
            </option>
          ))}
        </select>
        <Button variant="outline" onClick={() => start(section, true)}>
          <Shuffle />
          Новая серия
        </Button>
        <div className="quiz-session-progress">
          <div>
            <span>Пройдено</span>
            <strong>
              {sessionAnswered}/{pool.length}
            </strong>
          </div>
          <Progress
            aria-label="Пройдено заданий"
            value={pool.length ? (sessionAnswered / pool.length) * 100 : 0}
          />
        </div>
        <div className="lifetime-score">
          <Trophy />
          <div>
            <span>За всё время</span>
            <strong>
              {progress.quizCorrect}/{progress.quizAnswered}
            </strong>
          </div>
        </div>
      </aside>

      {!question ? (
        <p>В этом разделе нет заданий.</p>
      ) : (
        <article
          ref={stage}
          tabIndex={-1}
          aria-label={"Задание " + (questionIndex + 1)}
          className="quiz-card"
        >
          <div className="quiz-card-head">
            <span>
              Задание {questionIndex + 1} из {pool.length}
            </span>
            <div className="quiz-badges">
              <Badge variant="outline">{question.difficulty}</Badge>
              <Badge variant="outline">Билет {question.ticketNumber}</Badge>
            </div>
          </div>
          <div className="quiz-taxonomy">
            <span>{question.kind}</span>
            <span>{question.section}</span>
          </div>
          {question.context ? <p className="quiz-context">{question.context}</p> : null}
          <h2 className="quiz-question">{question.question}</h2>
          <div className="quiz-options" role="group" aria-label="Варианты ответа">
            {question.options.map((option, i) => {
              const isCorrect = option.id === question.correctId;
              const isSelected = selected === option.id;
              const stateClass = answered
                ? isCorrect
                  ? "is-correct"
                  : isSelected
                    ? "is-wrong"
                    : "is-neutral"
                : "";
              return (
                <button
                  type="button"
                  key={option.id}
                  className={`quiz-option ${stateClass}`}
                  onClick={() => choose(option.id)}
                  disabled={answered}
                  aria-pressed={isSelected}
                >
                  <span>{"ABCD"[i]}</span>
                  <span className="quiz-option-copy">
                    <strong>
                      {answered && isCorrect ? "Верно. " : isSelected ? "Ошибка. " : ""}
                      {option.text}
                    </strong>
                  </span>
                  {answered && isCorrect ? <CheckCircle2 /> : isSelected ? <XCircle /> : null}
                </button>
              );
            })}
          </div>
          {!answered ? (
            <div className="quiz-hint-wrap">
              <Button
                variant="ghost"
                aria-expanded={showHint}
                onClick={() => setShowHint((value) => !value)}
              >
                <Info />
                {showHint ? "Скрыть подсказку" : "Подсказка"}
              </Button>
              {showHint ? <p>{question.hint}</p> : null}
            </div>
          ) : null}
          <AnimatePresence>
            {answered ? (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="quiz-resolution"
                aria-live="polite"
              >
                <div
                  className={`quiz-feedback ${selectedCorrect ? "feedback-correct" : "feedback-wrong"}`}
                >
                  <div>
                    {selectedCorrect ? <CheckCircle2 /> : <AlertTriangle />}
                    <div>
                      <strong>{selectedCorrect ? "Точный выбор" : "Неверный ответ"}</strong>
                    </div>
                  </div>
                  <Button onClick={next}>
                    {sessionAnswered === pool.length ? "Начать новую серию" : "Следующее задание"}
                    <ArrowRight />
                  </Button>
                </div>
                {question.options.map((option, index) => (
                  <motion.details
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.18, delay: index * 0.025 }}
                    className="rationale"
                    key={question.id + option.id}
                    open={option.id === selected || option.id === question.correctId}
                  >
                    <summary>
                      {"ABCD"[index]} ·{" "}
                      {option.id === question.correctId
                        ? "Верный ответ"
                        : option.id === selected
                          ? "Ваш ответ"
                          : "Другой вариант"}
                    </summary>
                    <strong>{option.text}</strong>
                    <p>{option.feedback}</p>
                  </motion.details>
                ))}
                <div className="quiz-explanation">
                  <p className="eyebrow">Разбор</p>
                  <p>{question.explanation}</p>
                  <div className="quiz-sources" aria-label="Источники задания">
                    {question.sources.map((source) => (
                      <span key={`${question.id}-${source}`}>{source}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </article>
      )}
    </section>
  );
}
