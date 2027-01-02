import { useEffect, useState } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { Mode } from "@/lib/trainer-types";
import { CurrentYear } from "./CurrentYear";
import { labels } from "./TrainerNavigation";

const labs = [
  ["Научный сектор", "psy-msutf"],
  ["Тренажёр кейсов", "psy-case-trainer"],
  ["StatLab", "psy-stat-lab"],
  ["Экзаменариум", "gosy-vak-trainer"],
  ["Конструктор исследования", "research-constructor"],
];
export function SectorFooter({ onModeChange }: { onModeChange: (mode: Mode) => void }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    function update() {
      setShow(window.scrollY > 450);
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  function top() {
    document.getElementById("main-content")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function list(items: Mode[]) {
    return (
      <ul>
        {items.map((m) => (
          <li key={m}>
            <button
              onClick={() => {
                onModeChange(m);
                top();
              }}
            >
              {labels[m]}
            </button>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <>
      {show && (
        <button className="sector-back-top" onClick={top} aria-label="Наверх">
          <ArrowUp />
        </button>
      )}
      <footer className="sector-footer">
        <span className="sector-footer-mark" aria-hidden>
          Э
        </span>
        <div className="sector-container sector-footer-shell">
          <div className="sector-footer-top">
            <div>
              <h2>Экзаменариум</h2>
              <p>70 билетов, 35 практических кейсов, интервальное повторение и репетиция устного ответа</p>
            </div>
            <span className="sector-footer-edition">
              EXAM HALL / <CurrentYear />
            </span>
          </div>
          <div className="sector-footer-grid">
            <div>
              <h3>Режимы подготовки</h3>
              {list(["cards", "quiz", "cases", "oral"])}
            </div>
            <div>
              <h3>Учебная база</h3>
              {list(["overview", "tickets", "sources"])}
            </div>
            <div>
              <h3>Учебные лаборатории</h3>
              <ul>
                {labs.map(([name, domain]) => (
                  <li key={domain}>
                    <a href={"https://" + domain + ".vercel.app"}>
                      {name}
                      <ArrowUpRight />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Контакты</h3>
              <ul>
                <li>
                  <a href="https://msu.uz" target="_blank" rel="noreferrer">
                    Ташкентский филиал МГУ
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href="mailto:info@msu.uz">info@msu.uz</a>
                </li>
                <li>
                  <a href="https://t.me/psy_msutf" target="_blank" rel="noreferrer">
                    @psy_msutf
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="sector-footer-bottom">
            <span>
              © <CurrentYear /> Экзаменариум · Психология
            </span>
            <a href="https://t.me/speway" target="_blank" rel="noreferrer">
              spw · @speway
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
