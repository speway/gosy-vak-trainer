import { useEffect, useRef, useState } from "react";
import { Counter } from "./ReadinessTrace";
const options = ["Без повторений", "С интервалами 24ч–72ч", "Текущий темп"];
type Counts = { known: number; learning: number; due: number; total: number };
export function RetentionSummary({ known, learning, due, total }: Counts) {
  return (
    <p aria-live="polite" style={{ marginBottom: 14 }}>
      Освоено{" "}
      <strong>
        <Counter value={known} /> из {total}
      </strong>{" "}
      · В работе <Counter value={learning} /> · Пора повторить <Counter value={due} />
    </p>
  );
}
export function RetentionCurve(counts: Counts) {
  const { known, learning, due, total } = counts;
  const [mode, setMode] = useState(1);
  const host = useRef<HTMLDivElement>(null);
  const strength = 1 + (known * 3 + learning - due) / total;
  const pace = (known + learning - due) / total;
  useEffect(() => {
    const el = host.current!;
    let disposed = false;
    let cleanup = () => {};
    void import("two.js").then(({ default: Two }) => {
      if (disposed) return;
      const two = new Two({ width: el.clientWidth, height: 210, autostart: false }).appendTo(el);
      function draw() {
        const width = el.clientWidth;
        if (!width) return;
        two.clear();
        two.renderer.setSize(width, 210);
        const css = getComputedStyle(el);
        const color = (name: string) => css.getPropertyValue("--sector-" + name).trim();
        const x = (day: number) => 10 + ((width - 24) * day) / 8;
        for (const [day, text] of [
          [0, "0"],
          [1, "24ч"],
          [3, "72ч"],
          [7, "7д"],
        ] as const) {
          two.makeLine(x(day), 10, x(day), 178).stroke = color("border");
          const label = two.makeText(text, x(day), 195);
          label.fill = color("muted");
          label.size = 13;
        }
        function plot(boost: number, ink: string, weight: number) {
          let y = 1,
            last = 0,
            scale = strength;
          const pts: number[] = [];
          for (let i = 0; i <= 160; i++) {
            const day = i / 20;
            const current = y * Math.exp(-Math.sqrt((day - last) / scale));
            pts.push(x(day), 175 - current * 160);
            if (boost && [1, 3, 7].includes(day)) {
              last = day;
              scale *= 1 + boost;
              y = current + (1 - current) * boost;
              pts.push(x(day), 175 - y * 160);
              two.makeCircle(x(day), 175 - y * 160, 4).noStroke().fill = ink;
            }
          }
          const path = two.makePath(...pts);
          path.closed = false;
          path.noFill();
          path.stroke = ink;
          path.linewidth = weight;
        }
        plot(0, color(mode ? "muted" : "primary"), mode ? 1.5 : 3);
        if (mode) plot(mode === 1 ? 1 : pace, color("accent"), 3);
        two.update();
      }
      let raf = 0;
      let lastWidth = 0;
      const schedule = (force = false) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          if (disposed) return;
          const w = el.clientWidth;
          if (!w || (!force && w === lastWidth)) return;
          lastWidth = w;
          draw();
        });
      };
      const resize = new ResizeObserver(() => schedule(false));
      const theme = new MutationObserver(() => schedule(true));
      resize.observe(el);
      theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
      cleanup = () => {
        cancelAnimationFrame(raf);
        resize.disconnect();
        theme.disconnect();
        two.dispose();
      };
      lastWidth = el.clientWidth;
      draw();
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [strength, pace, mode]);
  return (
    <section className="study-panel">
      <h2>Кривая забывания и интервального повторения</h2>
      <RetentionSummary {...counts} />
      <div className="study-actions" role="group" aria-label="Сравнить режимы">
        {options.map((label, i) => (
          <button
            className="sector-chip-cta"
            key={label}
            aria-pressed={i === mode}
            onClick={() => setMode(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div ref={host} aria-hidden style={{ height: 210 }} />
      <p aria-live="polite">
        {
          [
            "Без повторений материал быстрее забывается в первые сутки.",
            "Тонкая линия — без повторений. Подъёмы — повторения через сутки, трое и семь суток от начала.",
            pace
              ? "Величина подъёмов зависит от доли изученных билетов без просрочки."
              : "Пока нет изученных билетов с актуальной оценкой. Линии совпадают.",
          ][mode]
        }{" "}
        Условная модель по мотивам кривой Эббингауза. Она не измеряет память.
      </p>
    </section>
  );
}
