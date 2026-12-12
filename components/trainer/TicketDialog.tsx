import * as React from "react";
import { ArrowLeft, ArrowRight, Layers, ListChecks, Mic, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Ticket, Rating } from "@/lib/trainer-types";
import { RatingButtons } from "./StudyControls";

export function TicketDialog({
  ticket,
  tickets,
  onSelect,
  onPractice,
  rating,
  onRate,
}: {
  ticket: Ticket;
  tickets: Ticket[];
  onSelect: (ticket: Ticket | null) => void;
  onPractice: (target: "cards" | "oral") => void;
  rating: number;
  onRate: (rating: Rating) => void;
}) {
  const [size, setSize] = React.useState(18);
  const index = tickets.indexOf(ticket);
  const scroll = React.useRef<HTMLDivElement>(null);
  const opener = React.useRef<Element | null>(null);
  const leaving = React.useRef(false);
  React.useLayoutEffect(() => {
    scroll.current?.scrollTo(0, 0);
  }, [ticket]);
  function practice(mode: "cards" | "oral") {
    leaving.current = true;
    onPractice(mode);
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onSelect(null);
      }}
    >
      <DialogContent
        className="ticket-dialog p-0"
        showCloseButton={false}
        onOpenAutoFocus={(e) => {
          opener.current = document.activeElement;
          e.preventDefault();
          scroll.current?.focus();
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          if (!leaving.current && opener.current instanceof HTMLElement && opener.current.isConnected)
            opener.current.focus();
          else document.getElementById("study")?.focus({ preventScroll: true });
        }}
      >
        <div className="reader-tools">
          <Button variant="ghost" onClick={() => practice("cards")}>
            <Layers />
            Карточки
          </Button>
          <Button variant="ghost" onClick={() => practice("oral")}>
            <Mic />
            Устно
          </Button>
          <Button
            variant="ghost"
            aria-label="Уменьшить шрифт"
            disabled={size <= 16}
            onClick={() => setSize(size - 2)}
          >
            А−
          </Button>
          <Button
            variant="ghost"
            aria-label="Увеличить шрифт"
            disabled={size >= 26}
            onClick={() => setSize(size + 2)}
          >
            А+
          </Button>
          <span className="sr-only" role="status">
            Размер шрифта {size}
          </span>
          <DialogClose asChild>
            <Button variant="ghost" aria-label="Закрыть билет">
              <X />
            </Button>
          </DialogClose>
        </div>
        <div
          ref={scroll}
          className="reader"
          tabIndex={0}
          role="region"
          aria-label="Материалы билета"
          style={{ "--reading-size": size / 16 + "rem" } as React.CSSProperties}
        >
          <div className="ticket-dialog-head">
            <DialogHeader aria-live="polite">
              <div className="ticket-dialog-meta">
                <Badge variant="outline">Билет {String(ticket.number).padStart(2, "0")}</Badge>
                <span>{ticket.section}</span>
              </div>
              <DialogTitle>{ticket.title}</DialogTitle>
              <DialogDescription>
                {ticket.source} · {ticket.wordCount.toLocaleString("ru-RU")} слов · ≈{" "}
                {ticket.estimatedMinutes} мин
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="ticket-dialog-body">
            <Tabs defaultValue="skeleton">
              <TabsList variant="line" className="ticket-tabs">
                <TabsTrigger value="skeleton">Каркас</TabsTrigger>
                <TabsTrigger value="full">Конспект</TabsTrigger>
                <TabsTrigger value="oral">План</TabsTrigger>
              </TabsList>
              <TabsContent value="skeleton" className="ticket-tab-content">
                <section className="summary-panel">
                  <p className="eyebrow">Суть билета</p>
                  <p>{ticket.summary}</p>
                </section>
                <section className="key-points-panel">
                  <h3>Опорные тезисы</h3>
                  <ol>
                    {ticket.keyPoints.map((point, index) => (
                      <li key={`${ticket.id}-point-${index}`}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <p>{point}</p>
                      </li>
                    ))}
                  </ol>
                </section>
                <div className="keyword-row">
                  {ticket.keywords.map((keyword) => (
                    <span key={keyword}>{keyword}</span>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="full" className="ticket-tab-content answer-prose">
                {ticket.answer.split("\n\n").map((paragraph, index) => (
                  <p key={`${ticket.id}-paragraph-${index}`}>{paragraph}</p>
                ))}
              </TabsContent>
              <TabsContent value="oral" className="ticket-tab-content oral-plan-panel">
                <h3>Логика ответа</h3>
                <ol>
                  {ticket.oralPlan.map((item, index) => (
                    <li key={`${ticket.id}-oral-${index}`}>
                      <span>{index + 1}</span>
                      {item}
                    </li>
                  ))}
                </ol>
                <div className="commission-check">
                  <ListChecks />
                  <div>
                    <strong>Перед завершением</strong>
                    <p>Свяжите авторов с идеями, приведите пример и сформулируйте вывод.</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        <footer className="ticket-dialog-footer">
          <Button
            variant="ghost"
            aria-label="Предыдущий билет"
            disabled={index <= 0}
            onClick={() => onSelect(tickets[index - 1])}
          >
            <ArrowLeft />
            <span>Предыдущий билет</span>
          </Button>
          <RatingButtons rating={rating} onRate={onRate} />
          <Button
            variant="ghost"
            aria-label="Следующий билет"
            disabled={index === tickets.length - 1}
            onClick={() => onSelect(tickets[index + 1])}
          >
            <span>Следующий билет</span>
            <ArrowRight />
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
