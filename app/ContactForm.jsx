"use client";
import { useActionState } from "react";
import { sendIdea } from "./actions";

export default function ContactForm() {
  const [state, action, pending] = useActionState(sendIdea, {
    message: "",
    fields: {},
  });
  return (
    <form action={action} className="form" aria-busy={pending}>
      <label>
        Ваше имя
        <input
          required
          name="name"
          readOnly={pending}
          defaultValue={state.fields.name ?? ""}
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
          readOnly={pending}
          defaultValue={state.fields.contact ?? ""}
          maxLength="254"
          placeholder="name@example.com или @username"
        />
      </label>
      <label>
        Ваша идея
        <textarea
          required
          name="idea"
          readOnly={pending}
          defaultValue={state.fields.idea ?? ""}
          maxLength="4000"
          placeholder="Что вы хотите создать?"
        ></textarea>
      </label>
      <button disabled={pending} type="submit">
        Обсудить идею ↗
      </button>
      <output role="status">{pending ? "Отправляем…" : state.message}</output>
    </form>
  );
}
