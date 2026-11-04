"use client";

import { MailCheck } from "lucide-react";
import { useActionState } from "react";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type ResetState, sendResetLink } from "./actions";

const idle: ResetState = { ok: true, message: "" };

export function ForgotForm() {
  const [state, formAction, pending] = useActionState(sendResetLink, idle);

  if (state.ok && state.message) {
    return (
      <p className="flex items-start gap-2 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800" role="status">
        <MailCheck className="mt-0.5 size-4 shrink-0" /> {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field id="email" label="Email">
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </Field>
      {!state.ok && <p className="text-sm text-destructive">{state.message}</p>}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
