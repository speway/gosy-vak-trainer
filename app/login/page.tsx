import { ThemePicker } from "@/components/trainer/TrainerNavigation";
import { LoginColumn } from "./LoginColumn";
import { Suspense } from "react";
import LoginForm from "./login-form";

export const metadata = {
  title: "Вход — Экзаменариум",
  description: "Авторизация для доступа к закрытым материалам подготовки к ГОСам и ВАК",
};

export default function LoginPage() {
  return (
    <>
      <a href="#main-content" className="sector-skip-link">
        Перейти к содержимому
      </a>
      <header className="sector-header">
        <div className="sector-container sector-header-inner">
          <div className="sector-brand">
            <span className="sector-brand-mark" aria-hidden>
              Э
            </span>
            <span className="sector-brand-copy">
              <span className="sector-brand-title">Экзаменариум</span>
              <span className="sector-brand-subtitle">Подготовка к ГОСам и ВАК</span>
            </span>
          </div>
          <ThemePicker />
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="login-page">
        <div className="login-card">
          <header>
            <LoginColumn />
            <div className="brand-lockup">
              <h1>Экзаменариум</h1>
            </div>
            <p>Подготовка к ГОСам и ВАК по психологии</p>
            <ul>
              {["70 билетов", "35 кейсов", "7 режимов", "Устная симуляция"].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </header>
          <Suspense
            fallback={
              <p className="login-form" role="status">
                Загружаем форму входа…
              </p>
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </>
  );
}
