import { useEffect, useRef } from "react";
import type { StudyProps, Mode } from "@/lib/trainer-types";

export function Counter({ value }: { value: number }) {
  const output = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  useEffect(() => {
    const el = output.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      disposed = false;
    const from = previous.current;
    previous.current = value;
    function finish() {
      disposed = true;
      cancelAnimationFrame(frame);
      el.textContent = String(value);
    }
    if (motion.matches || from === value) {
      finish();
      return;
    }
    motion.addEventListener("change", finish);
    void import("ola")
      .then(({ default: Ola }) => {
        if (disposed) return;
        const n = Ola({ value: from }, 500);
        n.set({ value });
        const start = performance.now();
        function draw() {
          if (performance.now() - start > 600) return finish();
          el.textContent = String(Math.round(n.value));
          frame = requestAnimationFrame(draw);
        }
        draw();
      })
      .catch(finish);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", finish);
    };
  }, [value]);
  return (
    <>
      <span aria-hidden ref={output}>
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
export function ReadinessTrace({
  data,
  progress,
  onModeChange,
  due,
}: { due: number; onModeChange: (mode: Mode) => void } & StudyProps) {
  const total = data.tickets.length;
  const ratings = data.tickets.map((t) => progress.ratings[t.id]);
  const oral = data.tickets.filter(
    (t) => progress.oralReview?.[t.id]?.checks.filter(Boolean).length === 3,
  ).length;
  const stages = [
    ["tickets", "Билеты", ratings.filter(Boolean).length, total],
    ["cards", "Карточки", ratings.filter((v) => v === 3).length, total],
    ["quiz", "Экспертный тест", progress.quizCorrect, progress.quizAnswered],
    ["cases", "Кейсы", progress.solvedCases.length, data.cases.length],
    ["oral", "Устный ответ", oral, total],
  ] as const;
  const scores = stages.map(([, , a, b]) => (b ? a / b : 0));
  const next = due ? 1 : scores.indexOf(Math.min(...scores));
  const percent = Math.round((scores.reduce((a, b) => a + b, 0) * 100) / stages.length);
  return (
    <section className="study-panel">
      <h2>Трасса готовности к комиссии</h2>
      <p>
        <strong>
          <Counter value={percent} />%
        </strong>{" "}
        · Среднее по пяти этапам
      </p>
      <div className="sector-trace">
        {stages.map(([mode, label, a, b], i) => (
          <button
            key={mode}
            className="sector-trace-node"
            data-state={scores[i] === 1 ? "pass" : i === next ? "active" : "warn"}
            onClick={() => onModeChange(mode)}
          >
            <span className="sector-trace-dot">0{i + 1}</span>
            <span>{label}</span>
            <strong>{b ? a + " / " + b : "Нет попыток"}</strong>
          </button>
        ))}
      </div>
      <small>
        Считаем оценённые билеты, карточки «Знаю», верные ответы в тесте, решённые кейсы и полные
        устные планы.
      </small>
      <button className="sector-chip-cta next-step" onClick={() => onModeChange(stages[next][0])}>
        {due ? "Пора повторить" : percent === 100 ? "Вернуться" : "Продолжить"} · {stages[next][1]}
      </button>
    </section>
  );
}
