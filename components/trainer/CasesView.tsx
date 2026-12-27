import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { AlertTriangle, CheckCircle2, ChevronRight, ChevronLeft, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { StudyProps } from "@/lib/trainer-types";
import { SearchField } from "./StudyControls";

function CaseDraft({ caseId }: { caseId: string }) {
  const key = "examarium-case-draft-v1:" + caseId;
  const [draft, setDraft] = React.useState(() => {
    try {
      return { text: localStorage.getItem(key) ?? "", error: false };
    } catch {
      return { text: "", error: true };
    }
  });
  function update(text: string) {
    try {
      if (text) localStorage.setItem(key, text);
      else localStorage.removeItem(key);
      setDraft({ text, error: false });
    } catch {
      setDraft({ text, error: true });
    }
  }
  return (
    <details className="scratchpad">
      <summary>Черновик гипотезы</summary>
      <div className="draft">
        <label htmlFor="draft">Моё решение</label>
        <textarea
          id="draft"
          rows={6}
          value={draft.text}
          onChange={(e) => update(e.target.value)}
          placeholder="Гипотеза, аргументы, дальнейшие шаги…"
          aria-describedby="draft-info"
        />
        <div className="result-line">
          <span>Символов — {Array.from(draft.text).length}</span>
          <Button variant="ghost" disabled={!draft.text} onClick={() => update("")}>
            Очистить черновик
          </Button>
        </div>
        <p id="draft-info" role="status">
          {draft.error
            ? "Хранилище недоступно. Скопируйте текст перед переходом."
            : draft.text
              ? "Сохранено в этом браузере"
              : "Черновик сохраняется на этом устройстве"}
        </p>
      </div>
    </details>
  );
}

export function CasesView({
  data,
  progress,
  onToggleSolved,
}: StudyProps & { onToggleSolved: (id: string) => void }) {
  const [id, setId] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const term = query.toLowerCase().trim();
  const filtered = data.cases.filter((item) => {
    const done = progress.solvedCases.includes(item.id);
    const matches = /^\d+$/.test(term)
      ? item.number === Number(term)
      : (item.title + " " + item.prompt).toLowerCase().includes(term);
    return matches && (status === "all" || done === (status === "done"));
  });
  const selectedIndex = Math.max(
    0,
    filtered.findIndex((item) => item.id === id),
  );
  const selectedCase = filtered[selectedIndex];
  const solved = progress.solvedCases.includes(selectedCase?.id);

  return (
    <section className="cases-layout">
      <aside className="case-index">
        <div className="case-index-head">
          <span role="status">Найдено {filtered.length}</span>
          <strong>
            Разобрано {progress.solvedCases.length}/{data.cases.length}
          </strong>
        </div>
        <Progress
          aria-label="Разобранные кейсы"
          value={(progress.solvedCases.length / data.cases.length) * 100}
        />
        <div className="case-filters">
          <SearchField
            label="Поиск по кейсам"
            query={query}
            onChange={(v) => {
              setQuery(v);
              setId("");
            }}
          />
          <select
            aria-label="Статус кейса"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setId("");
            }}
          >
            <option value="all">Все кейсы</option>
            <option value="new">Не разобраны</option>
            <option value="done">Разобраны</option>
          </select>
        </div>
        <div className="case-index-scroll">
          {filtered.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-current={item.id === selectedCase.id}
              className={item.number === selectedCase.number ? "is-active" : ""}
              onClick={() => setId(item.id)}
            >
              <span>{String(item.number).padStart(2, "0")}</span>
              <strong>{item.title}</strong>
              {progress.solvedCases.includes(item.id) ? <CheckCircle2 /> : null}
            </button>
          ))}
        </div>
      </aside>

      {!selectedCase ? (
        <div className="empty-state">
          Кейсов не найдено
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setStatus("all");
            }}
          >
            Сбросить фильтры
          </Button>
        </div>
      ) : (
        <article className="case-workspace">
          <div className="case-mobile-select">
            <Button
              variant="outline"
              size="icon"
              aria-label="Предыдущий кейс"
              disabled={!selectedIndex}
              onClick={() => setId(filtered[selectedIndex - 1].id)}
            >
              <ChevronLeft />
            </Button>
            <select
              aria-label="Выбрать кейс"
              value={selectedCase.id}
              onChange={(e) => setId(e.target.value)}
            >
              {filtered.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.number}. {item.title}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              size="icon"
              aria-label="Следующий кейс"
              disabled={selectedIndex >= filtered.length - 1}
              onClick={() => setId(filtered[selectedIndex + 1].id)}
            >
              <ChevronRight />
            </Button>
          </div>
          <div className="case-title-row">
            <div>
              <p className="eyebrow">Кейс {String(selectedCase.number).padStart(2, "0")}</p>
              <h2>{selectedCase.title}</h2>
            </div>
            <Button
              variant={solved ? "default" : "outline"}
              className={solved ? "know-button" : ""}
              aria-pressed={solved}
              onClick={() => onToggleSolved(selectedCase.id)}
            >
              <CheckCircle2 />
              {solved ? "Разобрано" : "Отметить разбор"}
            </Button>
          </div>

          <div className="case-prompt">
            {selectedCase.prompt.split("\n\n").map((paragraph, index) => (
              <p key={`${selectedCase.id}-prompt-${index}`}>{paragraph}</p>
            ))}
          </div>

          <section className="case-rubric">
            <div className="case-section-title">
              <ListChecks />
              <div>
                <h3>Алгоритм разбора</h3>
                <p>Сформулируйте свой ответ до открытия архивного решения.</p>
              </div>
            </div>
            <ol>
              {selectedCase.rubric.map((item, index) => (
                <li key={`${selectedCase.id}-rubric-${index}`}>
                  <span>{index + 1}</span>
                  {item}
                </li>
              ))}
            </ol>
          </section>

          <CaseDraft key={selectedCase.id} caseId={selectedCase.id} />
          <Accordion
            key={"solution" + selectedCase.id}
            type="single"
            collapsible
            className="case-accordion"
          >
            <AccordionItem value="archive">
              <AccordionTrigger>Архивный вариант решения</AccordionTrigger>
              <AccordionContent>
                <AnimatePresence>
                  <motion.div
                    key={selectedCase.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="archive-warning">
                      <AlertTriangle />
                      <p>
                        Это материал исходного сборника, а не единственно верный ответ. Проверяйте
                        логику, этику и актуальность методов.
                      </p>
                    </div>
                    <div className="archive-solution answer-prose">
                      {selectedCase.archiveSolution.split("\n\n").map((paragraph, index) => (
                        <p key={`${selectedCase.id}-solution-${index}`}>{paragraph}</p>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="risks">
              <AccordionTrigger>Что критически проверить</AccordionTrigger>
              <AccordionContent>
                <ul className="risk-list">
                  {selectedCase.redFlags.map((flag) => (
                    <li key={flag}>
                      <AlertTriangle />
                      {flag}
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </article>
      )}
    </section>
  );
}
