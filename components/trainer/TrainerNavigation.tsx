import { motion } from "motion/react";
import {
  BookOpen,
  Brain,
  Layers,
  LayoutDashboard,
  Moon,
  Sun,
  LogOut,
  Mic,
  Puzzle,
  ShieldCheck,
  X,
  Menu,
} from "lucide-react";
import type { Mode } from "@/lib/trainer-types";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
const NAV_ITEMS: {
  id: Mode;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Обзор", shortLabel: "Обзор", icon: LayoutDashboard },
  { id: "tickets", label: "Билеты", shortLabel: "Билеты", icon: BookOpen },
  { id: "cards", label: "Карточки", shortLabel: "Карточки", icon: Layers },
  { id: "quiz", label: "Экспертный тест", shortLabel: "Тест", icon: Brain },
  { id: "cases", label: "Кейсы", shortLabel: "Кейсы", icon: Puzzle },
  { id: "oral", label: "Устный ответ", shortLabel: "Ответ", icon: Mic },
  { id: "sources", label: "Источники и качество", shortLabel: "Источники", icon: ShieldCheck },
];

const MOBILE_NAV_ITEMS = NAV_ITEMS.filter(
  (item) => item.id !== "overview" && item.id !== "sources",
);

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

export function TrainerNavigation({
  mode,
  onModeChange,
  counts,
  onLogout,
}: {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  counts: { due: number; cases: number };
  onLogout: () => void;
}) {
  const { setOpenMobile, isMobile, open, toggleSidebar } = useSidebar();

  return (
    <>
      <SidebarHeader className="sidebar-brand">
        <button
          className="brand-lockup"
          type="button"
          onClick={() => {
            onModeChange("overview");
            setOpenMobile(false);
          }}
          aria-label="Открыть обзор"
        >
          <span className="brand-mark" aria-hidden="true">
            Э
          </span>
          <span>
            <strong>Экзаменариум</strong>
            <small>ГОС · психология</small>
          </span>
        </button>
        {isMobile && (
          <button aria-label="Закрыть меню" onClick={toggleSidebar}>
            <X />
          </button>
        )}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Режим подготовки</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      size="lg"
                      isActive={mode === item.id}
                      tooltip={item.label}
                      aria-label={item.label}
                      aria-current={mode === item.id ? "page" : undefined}
                      onClick={() => {
                        onModeChange(item.id);
                        setOpenMobile(false);
                      }}
                    >
                      {mode === item.id && (
                        <motion.i aria-hidden layoutId="sidebar-mode" className="mode-pill" />
                      )}
                      <Icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                    {item.id === "cards" && counts.due > 0 ? (
                      <SidebarMenuBadge>{counts.due}</SidebarMenuBadge>
                    ) : null}
                    {item.id === "cases" && counts.cases > 0 ? (
                      <SidebarMenuBadge>{counts.cases}</SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="sidebar-note">
          <strong>Учебная база</strong>
          <span>70 билетов · 35 кейсов</span>
          <span>39 экспертных заданий</span>
        </div>
        <button
          className="theme-switch"
          aria-label="Переключить тему"
          onClick={() => {
            const root = document.documentElement;
            const theme = root.dataset.theme === "night-study" ? "hall" : "night-study";
            root.dataset.theme = theme;
            try {
              localStorage.setItem("examarium-theme", theme);
            } catch {
              // Keep the theme for this page when storage is disabled.
            }
          }}
        >
          <span>
            <Moon /> Тёмная тема
          </span>
          <span>
            <Sun /> Светлая тема
          </span>
        </button>
        <div className="sidebar-auth-row">
          <button onClick={onLogout} aria-label="Выйти">
            <LogOut />
            <span>Выйти</span>
          </button>
          {!isMobile && (
            <SidebarTrigger
              aria-label={open ? "Свернуть меню" : "Развернуть меню"}
              aria-expanded={open}
            />
          )}
        </div>
      </SidebarFooter>
    </>
  );
}

export function MobileNavigation({
  mode,
  onModeChange,
}: {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}) {
  const { toggleSidebar, openMobile } = useSidebar();
  return (
    <>
      <div className="mobile-topbar">
        <button
          onClick={() => onModeChange("overview")}
          className="brand-lockup"
          aria-label="Обзор"
        >
          <span className="brand-mark">Э</span>
          <strong>Экзаменариум</strong>
        </button>
        <button className="mobile-menu-button" onClick={toggleSidebar} aria-expanded={openMobile}>
          <Menu />
          Меню
        </button>
      </div>
      <nav className="mobile-bottom-nav" aria-label="Основная навигация">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              type="button"
              key={item.id}
              aria-label={item.label}
              aria-current={mode === item.id ? "page" : undefined}
              className={mode === item.id ? "is-active" : ""}
              onClick={() => onModeChange(item.id)}
            >
              {mode === item.id && (
                <motion.i aria-hidden layoutId="mobile-mode" className="mode-pill" />
              )}
              <Icon />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
export function PageHeading({ mode }: { mode: Mode }) {
  const meta = MODE_META[mode];
  return (
    <header className="page-heading">
      <div>
        <p className="eyebrow">{meta.eyebrow}</p>
        <h1>{meta.title}</h1>
        {meta.description && <p>{meta.description}</p>}
      </div>
    </header>
  );
}
