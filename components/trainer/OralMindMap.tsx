import { useEffect, useRef, useState } from "react";
import type { Ticket } from "@/lib/trainer-types";

function outline(t: Ticket) {
  const parts = [...t.keyPoints, ...t.answer.split(/(?<=[.!?])\s+/)]
    .map((s) => s.trim())
    .filter((s) => s.length > 25);
  const match = (pattern: RegExp) => parts.find((s) => pattern.test(s));
  return [
    ["Билет № " + t.number, t.shortTitle || t.title],
    ["Ключевые тезисы", t.keyPoints[0] || t.summary],
    [
      "Авторы и подходы",
      match(/теори|подход|концепци|по мнению|автор/i) ??
        "Кто исследовал тему «" + t.keywords.slice(0, 2).join(", ") + "»?",
    ],
    [
      "Эмпирический пример",
      match(/эксперимент|наблюден|выборк|исследовани[ея] показ/i) ??
        "Как проверить основной тезис? Опишите метод и результат.",
    ],
    ["Вывод", match(/таким образом|следовательно|итак,/i) ?? t.summary],
  ];
}

export function OralMindMap({ ticket }: { ticket: Ticket }) {
  const host = useRef<HTMLDivElement>(null);
  const save = useRef<(() => string) | null>(null);
  const positions = useRef<Record<number, { x: number; y: number }>>({});
  const [items, setItems] = useState(() => outline(ticket));
  const [status, setStatus] = useState("");
  useEffect(() => {
    const el = host.current!;
    let disposed = false;
    let destroy = () => {};
    void import("konva")
      .then(({ default: K }) => {
        if (disposed) return;
        const stage = new K.Stage({ container: el, width: el.clientWidth, height: 1 });
        const layer = new K.Layer();
        stage.add(layer);
        function draw() {
          const width = el.clientWidth;
          if (!width) return;
          layer.destroyChildren();
          const css = getComputedStyle(el);
          const color = (name: string) => css.getPropertyValue("--sector-" + name).trim();
          const w = Math.min(width - 24, Math.max(240, width * 0.68), 620);
          const nodes = items.map(([label, value], i) => {
            const g = new K.Group({ draggable: true });
            const title = new K.Text({
              text: label,
              x: 14,
              y: 12,
              fontSize: 15,
              fontStyle: "bold",
              fill: color("primary"),
              width: w - 28,
            });
            const body = new K.Text({
              text: value,
              x: 14,
              y: 36,
              fontSize: 14,
              lineHeight: 1.4,
              fill: color("fg"),
              width: w - 28,
              wrap: "word",
            });
            const h = body.height() + 50;
            g.add(
              new K.Rect({
                width: w,
                height: h,
                fill: color("card"),
                stroke: color(i ? "accent" : "primary"),
                cornerRadius: 6,
              }),
              title,
              body,
            );
            return { g, h };
          });
          const height = nodes.reduce((sum, n) => sum + n.h + 36, 0);
          stage.size({ width, height });
          layer.add(new K.Rect({ width, height, fill: color("bg"), listening: false }));
          const arrows = nodes.slice(1).map(() => {
            const arrow = new K.Arrow({
              stroke: color("accent"),
              fill: color("accent"),
              strokeWidth: 2,
              pointerLength: 7,
              pointerWidth: 7,
            });
            layer.add(arrow);
            return arrow;
          });
          function connect() {
            arrows.forEach((arrow, i) => {
              const a = nodes[i],
                b = nodes[i + 1];
              const down = b.g.y() > a.g.y();
              arrow.points([
                a.g.x() + w / 2,
                a.g.y() + (down ? a.h : 0),
                b.g.x() + w / 2,
                b.g.y() + (down ? 0 : b.h),
              ]);
            });
          }
          let y = 14;
          nodes.forEach(({ g, h }, i) => {
            const saved = positions.current[i];
            const dx = width - w - 8,
              dy = height - h - 8;
            g.position(
              saved
                ? { x: 4 + saved.x * dx, y: 4 + saved.y * dy }
                : { x: i % 2 ? width - w - 12 : 12, y },
            );
            y += h + 36;
            g.on("dragmove", () => {
              g.x(Math.max(4, Math.min(dx + 4, g.x())));
              g.y(Math.max(4, Math.min(dy + 4, g.y())));
              positions.current[i] = { x: (g.x() - 4) / dx, y: (g.y() - 4) / dy };
              connect();
            });
            layer.add(g);
          });
          connect();
          layer.draw();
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
        resize.observe(el);
        const theme = new MutationObserver(() => schedule(true));
        theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
        destroy = () => {
          cancelAnimationFrame(raf);
          resize.disconnect();
          theme.disconnect();
          stage.destroy();
          save.current = null;
        };
        lastWidth = el.clientWidth;
        draw();
        save.current = () => stage.toDataURL({ pixelRatio: 2 });
      })
      .catch(() => {
        if (!disposed) setStatus("Карта недоступна. Используйте текстовый план.");
      });
    return () => {
      disposed = true;
      destroy();
    };
  }, [items]);
  function download() {
    if (!save.current) {
      setStatus("Дождитесь загрузки карты.");
      return;
    }
    try {
      const a = document.createElement("a");
      a.href = save.current();
      a.download = "ticket-" + ticket.number + ".png";
      a.click();
      setStatus("Карта билета № " + ticket.number + " передана для скачивания.");
    } catch {
      setStatus("Не удалось подготовить PNG. Сократите текст плана.");
    }
  }
  return (
    <section className="study-panel response-map">
      <h2>Карта ответа у доски</h2>
      <p>
        Перетаскивайте блоки или уточните выдержки из билета в текстовом плане. При смене билета
        схема создаётся заново.
      </p>
      <details>
        <summary>Текстовый план ответа</summary>
        <ol>
          {items.map(([label, value], i) => (
            <li key={i}>
              <label>
                {label}
                <textarea
                  rows={3}
                  value={value}
                  onChange={(e) =>
                    setItems(items.map((pair, j) => (i === j ? [label, e.target.value] : pair)))
                  }
                />
              </label>
            </li>
          ))}
        </ol>
      </details>
      <form
        className="study-actions"
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("cue") as HTMLInputElement;
          if (!input.value.trim()) return;
          setItems([...items, ["Подсказка", input.value.trim()]]);
          input.value = "";
          setStatus("Добавлена подсказка № " + (items.length - 4));
        }}
      >
        <input
          aria-label="Своя подсказка"
          placeholder="Своя подсказка"
          name="cue"
          required
          maxLength={160}
        />
        <button className="sector-chip-cta">Добавить подсказку</button>
      </form>
      <div className="study-actions">
        <button
          className="sector-chip-cta"
          onClick={() => {
            positions.current = {};
            setItems(outline(ticket));
            setStatus("Схема сброшена.");
          }}
        >
          Сбросить схему
        </button>
        <button className="sector-chip-cta next-step" onClick={download}>
          Скачать карту ответа (PNG)
        </button>
      </div>
      <div aria-live="polite">{status}</div>
      <div ref={host} aria-hidden />
    </section>
  );
}
