"use client";
import { useState } from "react";
export default function ContactForm() {
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setPending(true);
    setStatus("Отправляем…");
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (!response.ok || !result.emailAccepted) {
        setStatus(
          result.error || "Не удалось принять заявку. Попробуйте позже.",
        );
        return;
      }
      form.reset();
      setStatus(
        "Спасибо! Заявка принята. Мы свяжемся с вами по указанному контакту.",
      );
    } catch {
      setStatus(
        "Не удалось подтвердить отправку. Проверьте соединение и попробуйте ещё раз.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} className="form" method="post" action="/api/ideas">
      <label>
        Ваше имя
        <input
          required
          name="name"
          autoComplete="name"
          maxLength="100"
          placeholder="Как к вам обращаться?"
        />
      </label>
      <label>
        Почта или Telegram
        <input
          required
          name="contact"
          maxLength="254"
          placeholder="name@example.com или @username"
        />
      </label>
      <label>
        Ваша идея
        <textarea
          required
          name="idea"
          maxLength="4000"
          placeholder="Что вы хотите создать?"
        ></textarea>
      </label>
      <button disabled={pending} type="submit">
        Обсудить идею ↗
      </button>
      <output role="status">{status}</output>
    </form>
  );
}
