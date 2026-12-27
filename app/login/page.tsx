import { LoginColumn } from "./LoginColumn";
import { Suspense } from "react";
import LoginForm from "./login-form";

export const metadata = {
  title: "Вход — Экзаменариум",
  description: "Авторизация для доступа к закрытым материалам подготовки к ГОСам и ВАК",
};

export default function LoginPage() {
  return (
    <main className="login-page">
      <div className="login-card">
        <header>
          <LoginColumn />
          <div className="brand-lockup">
            <span className="brand-mark" aria-hidden>
              Э
            </span>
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
  );
}
