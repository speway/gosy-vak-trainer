"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Sun, Moon, Contrast, Check, Menu, X, ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import type { Mode } from "@/lib/trainer-types";

export const labels = {
  overview: "Обзор",
  tickets: "Билеты",
  cards: "Карточки",
  quiz: "Тест",
  cases: "Кейсы",
  oral: "Устный ответ",
  sources: "Источники",
};
const themes = [
  ["hall", "Светлая", Sun],
  ["night-study", "Ночная", Moon],
  ["high-contrast", "Высокий контраст", Contrast],
] as const;
function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
export function ThemePicker({ inline = false }: { inline?: boolean }) {
  const theme = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme,
    () => "hall",
  );
  const [, name, Icon] = themes.find((t) => t[0] === theme) ?? themes[0];
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function dismiss() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <div
      ref={wrap}
      className="sector-theme-wrap"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") dismiss();
      }}
    >
      {!inline && (
        <button
          ref={trigger}
          className="sector-dropdown-trigger"
          aria-label={"Тема оформления, " + name}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon size={19} />
          <ChevronDown size={15} />
        </button>
      )}
      {(open || inline) && (
        <div
          role="group"
          aria-label="Тема оформления"
          className={inline ? "sector-drawer-controls" : "sector-dropdown-panel"}
        >
          {themes.map(([id, label, Symbol]) => (
            <button
              key={id}
              className="sector-dropdown-item"
              aria-pressed={theme === id}
              onClick={() => {
                document.documentElement.dataset.theme = id;
                try {
                  localStorage.setItem("examarium-theme", id);
                } catch {
                  /* session only */
                }
                dismiss();
              }}
            >
              <Symbol size={18} />
              {label}
              {theme === id && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function TrainerNavigation({
  mode,
  onModeChange,
  due,
  onLogout,
}: {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  due: number;
  onLogout: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const el = dialog.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const background = document.querySelectorAll<HTMLElement>("main,footer");
    background.forEach((n) => (n.inert = true));
    root.style.overflow = "hidden";
    el.showModal();
    const wide = matchMedia("(min-width:1120px)");
    function close() {
      el.close();
    }
    wide.addEventListener("change", close);
    return () => {
      wide.removeEventListener("change", close);
      root.style.overflow = overflow;
      background.forEach((n) => (n.inert = false));
      el.close();
    };
  }, [open]);
  function go(m: Mode) {
    setOpen(false);
    onModeChange(m);
    window.scrollTo(0, 0);
  }
  function links(mobile = false) {
    return (Object.keys(labels) as Mode[]).map((m) => (
      <button
        key={m}
        className={mobile ? undefined : "sector-nav-link"}
        aria-current={mode === m ? "page" : undefined}
        onClick={() => go(m)}
      >
        {labels[m]}
        {m === "cards" && <span className="sector-nav-badge">{due}</span>}
        {!mobile && mode === m && (
          <motion.span layoutId="exam-nav" className="sector-nav-indicator" />
        )}
      </button>
    ));
  }
  const logout = (
    <button
      className="sector-chip-cta"
      onClick={() => {
        dialog.current?.close();
        onLogout();
      }}
    >
      Выйти
    </button>
  );
  return (
    <>
      <header className="sector-header">
        <div className="sector-container sector-header-inner">
          <button className="sector-brand" onClick={() => go("overview")}>
            <span aria-hidden className="sector-brand-mark">
              Э
            </span>
            <span className="sector-brand-copy">
              <span className="sector-brand-title">Экзаменариум</span>
              <span className="sector-brand-subtitle">Подготовка к ГОСам и ВАК</span>
            </span>
          </button>
          <nav className="sector-nav" aria-label="Режимы подготовки">
            {links()}
          </nav>
          <div className="sector-desktop-utils">
            <ThemePicker />
            {logout}
          </div>
          <button
            className="sector-burger-btn"
            aria-expanded={open}
            aria-controls="modes"
            aria-label="Открыть меню"
            onClick={() => setOpen(true)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <dialog
        id="modes"
        ref={dialog}
        aria-label="Меню"
        className="sector-drawer"
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          const buttons = e.currentTarget.querySelectorAll("button");
          const first = buttons[0],
            last = buttons[buttons.length - 1];
          if (e.target === (e.shiftKey ? first : last)) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
          }
        }}
      >
        <div className="sector-drawer-overlay" onClick={() => dialog.current?.close()} />
        <div className="drawer-heading">
          Экзаменариум
          <button
            className="sector-burger-btn"
            aria-label="Закрыть меню"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <nav aria-label="Режимы подготовки" className="sector-drawer-links">
          {links(true)}
        </nav>
        <ThemePicker inline />
        {logout}
      </dialog>
    </>
  );
}
const MODE_META: Record<Mode, { eyebrow: string; title: string; description: string }> = {
  overview: {
    eyebrow: "Центр подготовки",
    title: "Что учим сегодня?",
    description: "",
  },
  tickets: {
    eyebrow: "70 экзаменационных вопросов",
    title: "Билеты",
    description: "Краткий каркас, план ответа и полный конспект в одном месте.",
  },
  cards: {
    eyebrow: "Активное воспроизведение",
    title: "Карточки",
    description: "Вспомните ответ, сверьтесь с тезисами и оцените себя.",
  },
  quiz: {
    eyebrow: "Экспертная самопроверка",
    title: "Экспертный тест",
    description: "Выберите лучший ответ и сравните объяснения всех четырёх вариантов.",
  },
  cases: {
    eyebrow: "35 практических ситуаций",
    title: "Кейсы",
    description: "Сформулируйте гипотезы и сравните своё решение с архивным.",
  },
  oral: {
    eyebrow: "Репетиция перед комиссией",
    title: "Устный ответ",
    description: "Выберите билет, набросайте план и попробуйте уложиться во время.",
  },
  sources: {
    eyebrow: "Научная база",
    title: "Источники и качество",
    description:
      "Какие учебники и первоисточники лежат в основе заданий, а где нужна ручная сверка.",
  },
};

export function PageHeading({ mode }: { mode: Mode }) {
  const meta = MODE_META[mode];
  return (
    <header className="page-heading">
      <div>
        <p className="sector-eyebrow">{meta.eyebrow}</p>
        <h1>{meta.title}</h1>
        {meta.description && <p>{meta.description}</p>}
      </div>
    </header>
  );
}
