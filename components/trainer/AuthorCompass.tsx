"use client";

import { useMemo, useState } from "react";
import type { Ticket } from "@/lib/trainer-types";

const AUTHORS = [
  {
    id: "vygotsky",
    name: "Л. С. Выготский",
    pattern: /выготск/i,
    anchor: "Культурно-историческая теория, высшие психические функции, зона ближайшего развития.",
  },
  {
    id: "leontiev",
    name: "А. Н. Леонтьев",
    pattern: /леонтьев/i,
    anchor: "Теория деятельности: деятельность — действие — операция, мотив и личностный смысл.",
  },
  {
    id: "luria",
    name: "А. Р. Лурия",
    pattern: /лури[яиюе]/i,
    anchor: "Нейропсихология, три функциональных блока мозга, системная динамическая локализация.",
  },
  {
    id: "rubinstein",
    name: "С. Л. Рубинштейн",
    pattern: /рубинштейн/i,
    anchor: "Принцип единства сознания и деятельности, субъектно-деятельностный подход.",
  },
  {
    id: "galperin",
    name: "П. Я. Гальперин",
    pattern: /гальперин/i,
    anchor: "Теория поэтапного формирования умственных действий, ориентировочная основа действия.",
  },
  {
    id: "elkonin",
    name: "Д. Б. Эльконин",
    pattern: /эльконин/i,
    anchor: "Периодизация психического развития, ведущая деятельность и ролевая игра.",
  },
  {
    id: "piaget",
    name: "Ж. Пиаже",
    pattern: /пиаже/i,
    anchor: "Генетическая эпистемология, стадии интеллекта, ассимиляция и аккомодация.",
  },
  {
    id: "freud",
    name: "З. Фрейд",
    pattern: /фрейд/i,
    anchor: "Психоанализ, структура психики (Ид/Эго/Супер-Эго), защитные механизмы.",
  },
  {
    id: "bandura",
    name: "А. Бандура",
    pattern: /бандур/i,
    anchor: "Социально-когнитивная теория, научение через наблюдение и самоэффективность.",
  },
  {
    id: "rogers",
    name: "К. Роджерс",
    pattern: /роджерс/i,
    anchor: "Гуманистический подход, Я-концепция, безусловное принятие и конгруэнтность.",
  },
  {
    id: "maslow",
    name: "А. Маслоу",
    pattern: /маслоу/i,
    anchor: "Иерархия потребностей, дефицитарная мотивация и самоактуализация.",
  },
  {
    id: "beck",
    name: "А. Бек",
    pattern: /\bбек[ауе]?\b|когнитивн.*терапи/i,
    anchor: "Когнитивная модель депрессии и тревоги, автоматические мысли и когнитивные искажения.",
  },
];

export function AuthorCompass({
  tickets,
  onOpenTicket,
}: {
  tickets: Ticket[];
  onOpenTicket: (ticket: Ticket) => void;
}) {
  const [selectedId, setSelectedId] = useState(AUTHORS[0].id);

  const authorMap = useMemo(() => {
    const map: Record<string, Ticket[]> = {};
    for (const author of AUTHORS) {
      map[author.id] = tickets.filter((t) =>
        author.pattern.test(`${t.title} ${t.summary} ${t.answer} ${t.keyPoints.join(" ")} ${t.keywords.join(" ")}`),
      );
    }
    return map;
  }, [tickets]);

  const current = AUTHORS.find((a) => a.id === selectedId) ?? AUTHORS[0];
  const matches = authorMap[current.id] ?? [];

  return (
    <section className="study-panel author-compass" aria-labelledby="author-compass-title">
      <div className="sector-eyebrow">Сквозной указатель по 70 билетам</div>
      <h2 id="author-compass-title">Компас авторов и психологических школ</h2>
      <p>
        Выберите классика психологии — ниже сразу откроются все билеты, где упоминаются его понятия,
        эксперименты и споры со смежными школами.
      </p>

      <div className="author-pills" role="group" aria-label="Выбор автора">
        {AUTHORS.map((author) => {
          const count = authorMap[author.id]?.length ?? 0;
          return (
            <button
              key={author.id}
              type="button"
              className="author-pill"
              aria-pressed={author.id === current.id}
              onClick={() => setSelectedId(author.id)}
            >
              <span>{author.name}</span>
              <small>{count}</small>
            </button>
          );
        })}
      </div>

      <div className="author-detail" aria-live="polite">
        <div className="author-detail-head">
          <strong>{current.name}</strong>
          <span>Найдено в билетах: {matches.length}</span>
        </div>
        <p>{current.anchor}</p>
        {matches.length > 0 ? (
          <div className="author-tickets">
            {matches.map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                className="author-ticket-chip"
                onClick={() => onOpenTicket(ticket)}
              >
                <b>№ {String(ticket.number).padStart(2, "0")}</b>
                <span>{ticket.shortTitle || ticket.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="muted-note">В текущем массиве билетов прямых совпадений не найдено.</p>
        )}
      </div>
    </section>
  );
}
