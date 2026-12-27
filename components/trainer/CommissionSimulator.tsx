"use client";

import { useState } from "react";
import type { CaseItem, StudyContent, Ticket } from "@/lib/trainer-types";

const RUBRIC_CRITERIA = [
  "Чётко даны базовые определения и терминологические границы",
  "Сопоставлены отечественная (Выготский/Леонтьев/Рубинштейн/Лурия) и зарубежная традиции",
  "Приведены минимум 2 автора, классический эксперимент или эмпирический факт",
  "Логично разобран практический кейс с указанием рисков и границ метода",
  "Дан спокойный аргументированный ответ на уточняющие блиц-вопросы комиссии",
];

type DrawState = {
  ticket: Ticket;
  caseItem: CaseItem;
  blitz: string[];
  drawNumber: number;
};

function makeBlitz(ticket: Ticket): string[] {
  const focus = ticket.shortTitle || ticket.title;
  const second =
    ticket.section && !/общ/i.test(ticket.section)
      ? `Какой классический эксперимент или диагностический метод из раздела «${ticket.section}» лучше всего подтверждает ключевой тезис этого билета?`
      : `Как изменилась трактовка этого явления в отечественной школе (Выготский, Леонтьев, Рубинштейн) по сравнению с зарубежной традицией?`;
  return [
    `В чём главное теоретическое ограничение или предмет научной критики по теме «${focus}»?`,
    second,
  ];
}

export function CommissionSimulator({
  data,
  onOpenTicket,
  onSelectTicket,
}: {
  data: StudyContent;
  onOpenTicket: (ticket: Ticket) => void;
  onSelectTicket?: (ticket: Ticket) => void;
}) {
  const [draw, setDraw] = useState<DrawState>(() => {
    const ticket = data.tickets[0];
    const caseItem = data.cases[0];
    return { ticket, caseItem, blitz: makeBlitz(ticket), drawNumber: 1 };
  });
  const [checked, setChecked] = useState<boolean[]>(() => RUBRIC_CRITERIA.map(() => false));
  const [verdictShown, setVerdictShown] = useState(false);
  const [status, setStatus] = useState("");

  function pullRandomTicket() {
    const tIndex = Math.floor(Math.random() * data.tickets.length);
    const cIndex = Math.floor(Math.random() * data.cases.length);
    const ticket = data.tickets[tIndex] ?? data.tickets[0];
    const caseItem = data.cases[cIndex] ?? data.cases[0];
    setDraw((prev) => ({
      ticket,
      caseItem,
      blitz: makeBlitz(ticket),
      drawNumber: prev.drawNumber + 1,
    }));
    setChecked(RUBRIC_CRITERIA.map(() => false));
    setVerdictShown(false);
    onSelectTicket?.(ticket);
    setStatus(`Вытянут экзаменационный билет: теория № ${ticket.number} + кейс № ${caseItem.number}.`);
  }

  const score = checked.filter(Boolean).length;
  const verdict =
    score === 5
      ? { grade: "Отлично (5)", detail: "Полный структурированный ответ уровня государственной комиссии." }
      : score === 4
        ? { grade: "Хорошо (4)", detail: "Сильная база — докрутите один оставшийся критерий рубрики." }
        : score === 3
          ? { grade: "Удовлетворительно (3)", detail: "Каркас есть, но комиссии не хватит эмпирики или разбора кейса." }
          : { grade: "Нужен повтор", detail: "Откройте конспект билета и проговорите тезисы вслух ещё раз." };

  async function copySheet() {
    const text = [
      `Экзаменационный билет комиссии #${draw.drawNumber}`,
      `Часть I (Теория): Билет № ${draw.ticket.number} — ${draw.ticket.title}`,
      `Часть II (Практический кейс): Кейс № ${draw.caseItem.number} — ${draw.caseItem.title}`,
      `Часть III (Блиц комиссии):`,
      ...draw.blitz.map((q, i) => `${i + 1}. ${q}`),
      `Самооценка по рубрике: ${score}/5 · ${verdict.grade}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Лист репетиции скопирован в буфер обмена.");
    } catch {
      setStatus("Не удалось скопировать лист автоматически.");
    }
  }

  return (
    <section className="study-panel commission-sim" aria-labelledby="commission-title">
      <div className="commission-head">
        <div>
          <div className="sector-eyebrow">Симуляция экзаменационной комиссии</div>
          <h2 id="commission-title">Вытянуть полный билет ГОС (3 части)</h2>
        </div>
        <button type="button" className="sector-chip-cta" onClick={pullRandomTicket}>
          Вытянуть новый билет
        </button>
      </div>

      <div className="commission-parts">
        <article className="commission-part">
          <span className="commission-tag">Часть I · Теория (Билет № {draw.ticket.number})</span>
          <h3>{draw.ticket.title}</h3>
          <p>{draw.ticket.summary}</p>
          <button type="button" className="commission-link" onClick={() => onOpenTicket(draw.ticket)}>
            Свериться с конспектом билета →
          </button>
        </article>

        <article className="commission-part">
          <span className="commission-tag">Часть II · Практический кейс (№ {draw.caseItem.number})</span>
          <h3>{draw.caseItem.title}</h3>
          <p>{draw.caseItem.prompt.slice(0, 260)}{draw.caseItem.prompt.length > 260 ? "…" : ""}</p>
        </article>

        <article className="commission-part">
          <span className="commission-tag">Часть III · Блиц-вопросы комиссии</span>
          <ol className="commission-blitz">
            {draw.blitz.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </article>
      </div>

      <div className="commission-rubric">
        <strong>Рубрика самопроверки перед комиссией ({score} / {RUBRIC_CRITERIA.length})</strong>
        <div className="commission-checks">
          {RUBRIC_CRITERIA.map((item, idx) => (
            <label key={item} className="commission-check">
              <input
                type="checkbox"
                checked={checked[idx]}
                onChange={(e) => {
                  const next = [...checked];
                  next[idx] = e.target.checked;
                  setChecked(next);
                }}
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
        <div className="commission-actions">
          <button type="button" className="sector-chip-cta" onClick={() => setVerdictShown(true)}>
            Оценить мой ответ
          </button>
          <button type="button" className="commission-link" onClick={copySheet}>
            Скопировать билет и итог
          </button>
        </div>
      </div>

      {verdictShown && (
        <div className="commission-verdict" aria-live="polite">
          <strong>Предварительный вердикт: {verdict.grade}</strong>
          <p>{verdict.detail}</p>
        </div>
      )}
      <p role="status" aria-live="polite" className="commission-status">
        {status}
      </p>
    </section>
  );
}
