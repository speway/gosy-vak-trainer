import * as React from "react";
import { ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StudyContent, Ticket, ProgressState } from "@/lib/trainer-types";
import { SectionSelect, SearchField } from "./StudyControls";

function getRatingLabel(rating: number) {
  if (rating === 3) return "Освоен 3/3";
  if (rating === 2) return "В процессе · 2/3";
  if (rating === 1) return "В процессе · 1/3";
  return "Не начат";
}

function getRatingClass(rating: number) {
  if (rating === 3) return "status-known";
  if (rating === 2) return "status-learning";
  if (rating === 1) return "status-hard";
  return "status-new";
}

export function TicketsView({
  data,
  progress,
  onOpenTicket,
  initialSection,
}: {
  data: StudyContent;
  initialSection: string;
  progress: ProgressState;
  onOpenTicket: (ticket: Ticket, list: Ticket[]) => void;
}) {
  const [query, setQuery] = React.useState("");
  const [section, setSection] = React.useState(initialSection);
  const [status, setStatus] = React.useState("all");

  const filtered = React.useMemo(() => {
    const normalized = query.toLowerCase().trim();
    return data.tickets.filter((ticket) => {
      const rating = progress.ratings[ticket.id] ?? 0;
      const matchesQuery =
        !normalized ||
        (/^\d+$/.test(normalized)
          ? ticket.number === Number(normalized)
          : ticket.title.toLowerCase().includes(normalized) ||
            ticket.summary.toLowerCase().includes(normalized) ||
            ticket.keyPoints.some((point) => point.toLowerCase().includes(normalized)) ||
            ticket.keywords.some((keyword) => keyword.toLowerCase().includes(normalized)) ||
            ticket.answer.toLowerCase().includes(normalized));
      const matchesSection = section === "all" || ticket.section === section;
      const matchesStatus =
        status === "all" ||
        (status === "new" && rating === 0) ||
        (status === "learning" && rating > 0 && rating < 3) ||
        (status === "known" && rating === 3);
      return matchesQuery && matchesSection && matchesStatus;
    });
  }, [data.tickets, progress.ratings, query, section, status]);

  return (
    <section>
      <div className="filter-bar">
        <SearchField query={query} onChange={setQuery} label="Номер, тема или автор" />
        <SectionSelect sections={data.sections} value={section} onChange={setSection} />
        <select value={status} aria-label="Статус билета" onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Все статусы</option>
          <option value="new">Не начат</option>
          <option value="learning">В процессе</option>
          <option value="known">Освоен 3/3</option>
        </select>
      </div>
      <div className="result-line">
        <span role="status">
          {section === "all" ? "Все разделы" : section} · {filtered.length} из {data.tickets.length}
        </span>
        {(query || section !== "all" || status !== "all") && (
          <Button
            variant="ghost"
            onClick={() => {
              setQuery("");
              setSection("all");
              setStatus("all");
            }}
          >
            Сбросить фильтры
          </Button>
        )}
      </div>
      {filtered.length ? (
        <div className="ticket-list">
          {filtered.map((ticket) => {
            const rating = progress.ratings[ticket.id] ?? 0;
            return (
              <button
                type="button"
                key={ticket.id}
                className="ticket-row"
                onClick={() => onOpenTicket(ticket, filtered)}
              >
                <span className="ticket-row-number">{String(ticket.number).padStart(2, "0")}</span>
                <span className="ticket-row-content">
                  <small>{ticket.section}</small>
                  <strong>{ticket.title}</strong>
                </span>
                <span className="ticket-row-meta">
                  <span className={`status-pill ${getRatingClass(rating)}`}>
                    {getRatingLabel(rating)}
                  </span>
                  <small>{ticket.estimatedMinutes} мин</small>
                </span>
                <ChevronRight className="ticket-row-arrow" />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Search />
          <h2>Ничего не нашлось</h2>
          <p>Сбросьте фильтры или попробуйте более короткий запрос.</p>
        </div>
      )}
    </section>
  );
}
