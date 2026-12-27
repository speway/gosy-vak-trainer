"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, User, Eye, EyeOff, AlertCircle, ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/";

  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Пожалуйста, заполните логин и пароль");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Неверный логин или пароль");
        setLoading(false);
        return;
      }

      // Login success: redirect to requested page or home
      router.push(from);
      router.refresh();
    } catch {
      setError("Ошибка сети при входе. Попробуйте ещё раз.");
      setLoading(false);
    }
  };

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <div className="sector-eyebrow">Доступ к материалам</div>
      <h2>Вход в тренажёр</h2>
      <div role="alert">
        {error && <AlertCircle />}
        {error}
      </div>
      <label htmlFor="username">Логин</label>
      <div className="login-input">
        <User />
        <input
          id="username"
          name="username"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Введите логин"
        />
      </div>
      <label htmlFor="password">Пароль</label>
      <div className="login-input">
        <Lock />
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Введите пароль"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
          aria-pressed={showPassword}
          aria-controls="password"
        >
          {showPassword ? <EyeOff /> : <Eye />}
        </button>
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="animate-spin" />
            Проверяем данные…
          </>
        ) : (
          <>
            Войти <ArrowRight />
          </>
        )}
      </Button>
      <p>Доступ к материалам есть у слушателей курса.</p>
    </form>
  );
}
