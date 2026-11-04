"use client";

import { useActionState } from "react";
import { submitTicket, type TicketState } from "./actions";
import { TOPICS } from "./topics";

const idle: TicketState = { ok: true, message: "" };

export function SupportForm() {
  const [state, formAction, pending] = useActionState(submitTicket, idle);

  if (state.ok && state.message) {
    return (
      <p className="text-green-600" role="status">
        {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="field">
        Your name
        <input name="name" required maxLength={100} autoComplete="name" className="input" />
      </label>
      <label className="field">
        Email or phone (so we can reply)
        <input name="contact" required maxLength={200} autoComplete="email" className="input" />
      </label>
      <label className="field">
        Topic
        <select name="topic" required defaultValue="" className="input">
          <option value="" disabled>
            Choose one
          </option>
          {Object.entries(TOPICS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Message
        <textarea name="message" required maxLength={2000} rows={5} className="input" />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {!state.ok && (
        <p className="text-sm text-red-600" role="status">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
