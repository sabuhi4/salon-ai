"use client";

import { CircleCheck } from "lucide-react";
import { useActionState } from "react";
import { Field, selectClass } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitTicket, type TicketState } from "./actions";
import { TOPICS } from "./topics";

const idle: TicketState = { ok: true, message: "" };

export function SupportForm() {
  const [state, formAction, pending] = useActionState(submitTicket, idle);

  if (state.ok && state.message) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-emerald-50 p-4 text-emerald-800" role="status">
        <CircleCheck className="size-4 shrink-0" /> {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field id="name" label="Your name">
        <Input id="name" name="name" required maxLength={100} autoComplete="name" />
      </Field>
      <Field id="contact" label="Email or phone" hint="So we can reply to you.">
        <Input id="contact" name="contact" required maxLength={200} autoComplete="email" />
      </Field>
      <Field id="topic" label="Topic">
        <select id="topic" name="topic" required defaultValue="" className={selectClass}>
          <option value="" disabled>
            Choose one
          </option>
          {Object.entries(TOPICS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="message" label="Message">
        <Textarea id="message" name="message" required maxLength={2000} rows={5} />
      </Field>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {!state.ok && (
        <p className="text-sm text-destructive" role="status">
          {state.message}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} className="self-start">
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
