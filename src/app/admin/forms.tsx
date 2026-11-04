"use client";

import { Plus, X } from "lucide-react";
import { type FormEvent, startTransition, useActionState, useEffect, useRef } from "react";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type ActionState, closeTicket, createSalon, updateSalonNumbers } from "./actions";

const idle: ActionState = { ok: true, message: "" };

const Status = ({ state }: { state: ActionState }) =>
  state.message ? (
    <p className={`text-sm ${state.ok ? "text-emerald-600" : "text-destructive"}`} role="status">
      {state.message}
    </p>
  ) : null;

// Submits without React's automatic form reset, so typed values stay when the action returns an error.
const submitKeepingValues = (formAction: (formData: FormData) => void) => (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  startTransition(() => formAction(formData));
};

export function AddSalonForm() {
  const [state, formAction, pending] = useActionState(createSalon, idle);
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the form only after a salon was created.
  useEffect(() => {
    if (state.ok && state.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} onSubmit={submitKeepingValues(formAction)} className="grid gap-4 sm:grid-cols-2">
      <Field id="new-owner-email" label="Owner email" hint="We send the owner an invite to set a password.">
        <Input id="new-owner-email" name="email" type="email" required />
      </Field>
      <Field id="new-salon-name" label="Salon name">
        <Input id="new-salon-name" name="name" required maxLength={100} />
      </Field>
      <Field id="new-twilio-number" label="Twilio number" hint="Optional. You can add it later.">
        <Input id="new-twilio-number" name="twilioNumber" placeholder="+16175550123" />
      </Field>
      <Field id="new-owner-phone" label="Owner mobile" hint="Optional. For hand-off alerts and the nightly summary.">
        <Input id="new-owner-phone" name="ownerPhone" placeholder="+16175550123" />
      </Field>
      <div className="flex items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          <Plus /> {pending ? "Adding…" : "Add salon and invite owner"}
        </Button>
        <Status state={state} />
      </div>
    </form>
  );
}

export function SalonNumbersForm({
  id,
  twilioNumber,
  ownerPhone,
}: {
  id: string;
  twilioNumber: string | null;
  ownerPhone: string | null;
}) {
  const [state, formAction, pending] = useActionState(updateSalonNumbers, idle);

  return (
    <form onSubmit={submitKeepingValues(formAction)} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field id={`twilio-${id}`} label="Twilio number">
          <Input id={`twilio-${id}`} name="twilioNumber" defaultValue={twilioNumber ?? ""} placeholder="+16175550123" />
        </Field>
        <Field id={`owner-phone-${id}`} label="Owner mobile">
          <Input id={`owner-phone-${id}`} name="ownerPhone" defaultValue={ownerPhone ?? ""} placeholder="+16175550123" />
        </Field>
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </div>
      <Status state={state} />
    </form>
  );
}

export function CloseTicketButton({ id }: { id: string }) {
  const [state, formAction, pending] = useActionState(closeTicket, idle);

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="outline" size="xs" disabled={pending}>
        <X /> {pending ? "…" : "Close"}
      </Button>
      {!state.ok && <span className="text-xs text-destructive">{state.message}</span>}
    </form>
  );
}
