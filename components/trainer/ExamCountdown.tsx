"use client";

import { useSyncExternalStore } from "react";
import { CalendarDays } from "lucide-react";

const DATE_KEY = "examarium-exam-date-v1";
const EVENT = "examarium-date-updated";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(DATE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function ExamCountdown({
  known,
  total,
  due,
}: {
  known: number;
  total: number;
  due: number;
}) {
  const savedDate = useSyncExternalStore(subscribe, getSnapshot, () => "");
  const remaining = Math.max(0, total - known);

  function saveDate(value: string) {
    try {
      if (value) localStorage.setItem(DATE_KEY, value);
      else localStorage.removeItem(DATE_KEY);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(EVENT));
  }

  let daysLeft: number | null = null;
  if (savedDate) {
    const target = new Date(savedDate + "T09:00:00");
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    daysLeft = diff;
  }

  const perDay =
    daysLeft !== null && daysLeft > 0 ? Math.ceil(remaining / daysLeft) : remaining;

  const pace =
    daysLeft === null
      ? null
      : daysLeft <= 0
        ? { label: "День экзамена", tone: "urgent", text: "Сделайте лёгкое повторение ключевых определений и выспитесь." }
        : perDay <= 3
          ? { label: "Спокойный темп", tone: "calm", text: `Хватит ${perDay} новых билетов и ${due} повторений в день.` }
          : perDay <= 6
            ? { label: "Рабочий темп", tone: "steady", text: `Держите ритм: ${perDay} билетов/день + повторение по графику.` }
            : { label: "Интенсив", tone: "urgent", text: `Высокая плотность (${perDay} билетов/день): сначала закройте базовые разделы и кейсы.` };

  return (
    <section className="study-panel exam-countdown" aria-labelledby="countdown-title">
      <div className="countdown-row">
        <div>
          <div className="sector-eyebrow">Планировщик до госэкзамена</div>
          <h2 id="countdown-title">Обратный отсчёт и норма на день</h2>
        </div>
        <label className="countdown-picker">
          <span>
            <CalendarDays size={16} aria-hidden="true" /> Дата экзамена
          </span>
          <input
            type="date"
            value={savedDate}
            onChange={(e) => saveDate(e.target.value)}
          />
        </label>
      </div>

      {daysLeft !== null && pace ? (
        <div className="countdown-metrics">
          <div className="countdown-stat">
            <strong>{Math.max(0, daysLeft)}</strong>
            <span>{daysLeft <= 0 ? "дней (пора на экзамен)" : "дней осталось"}</span>
          </div>
          <div className="countdown-stat">
            <strong>{remaining}</strong>
            <span>билетов не освоено</span>
          </div>
          <div className="countdown-stat">
            <strong>{daysLeft > 0 ? perDay : "—"}</strong>
            <span>новых билетов в день</span>
          </div>
          <div className={`countdown-pace tone-${pace.tone}`}>
            <strong>{pace.label}</strong>
            <p>{pace.text}</p>
          </div>
        </div>
      ) : (
        <p>
          Укажите дату экзамена — система рассчитает точную ежедневную квоту новых билетов с учётом уже
          освоенных ({known} из {total}) и очереди повторения ({due} на сегодня).
        </p>
      )}
    </section>
  );
}
