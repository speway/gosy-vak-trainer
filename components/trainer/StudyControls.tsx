import * as React from "react";
import { Keyboard, KeyboardOff } from "lucide-react";
import { ignoreShortcut } from "@/lib/trainer-utils";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Rating, Section } from "@/lib/trainer-types";

export function SearchField({
  label,
  query,
  onChange,
}: {
  label: string;
  query: string;
  onChange: (query: string) => void;
}) {
  return (
    <div className="search-field">
      <Search aria-hidden />
      <Input
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
      />
      {query && (
        <button className="search-clear-button" aria-label="Очистить поиск" onClick={() => onChange("")}>
          <X />
        </button>
      )}
    </div>
  );
}

export function SectionSelect({
  sections,
  value,
  onChange,
}: {
  sections: Section[];
  value: string;
  onChange: (section: string) => void;
}) {
  return (
    <select aria-label="Раздел" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="all">Все разделы</option>
      {sections.map((section) => (
        <option key={section.id} value={section.title}>
          {section.number}. {section.title}
        </option>
      ))}
    </select>
  );
}

export function RatingButtons({
  rating,
  onRate,
}: {
  rating?: number;
  onRate: (rating: Rating) => void;
}) {
  return (
    <div className="rating-buttons" role="group" aria-label="Оценка готовности">
      {([1, 2, 3] as const).map((value) => (
        <Button
          key={value}
          variant={rating === value ? "default" : "outline"}
          aria-pressed={rating === undefined ? undefined : rating === value}
          onClick={() => onRate(value)}
        >
          {["Трудно", "Повторить", "Знаю"][value - 1]}
        </Button>
      ))}
    </div>
  );
}

export function SeriesTitle({
  children,
  hint,
  onKey,
}: {
  children: React.ReactNode;
  hint: string;
  onKey: (event: KeyboardEvent) => void;
}) {
  const [enabled, setEnabled] = React.useState(true);
  const handle = React.useEffectEvent((event: KeyboardEvent) => {
    if (!ignoreShortcut(event)) onKey(event);
  });
  React.useEffect(() => {
    if (!enabled) return;
    const listener = (event: KeyboardEvent) => handle(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [enabled]);
  return (
    <>
      <div className="series-title">
        <h2>{children}</h2>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Горячие клавиши"
          aria-pressed={enabled}
          title={enabled ? "Отключить горячие клавиши. " + hint : "Включить горячие клавиши"}
          onClick={() => setEnabled(!enabled)}
        >
          {enabled ? <Keyboard /> : <KeyboardOff />}
        </Button>
      </div>
      <p className="keyboard-hint">{enabled ? hint : "Горячие клавиши отключены"}</p>
    </>
  );
}
