"use client";

import { Check, Undo2 } from "lucide-react";
import { useActionState } from "react";
import { Field } from "@/components/field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Salon } from "@/lib/salon";
import { type ActionState, setMessageResolved, updateSalon } from "./actions";

const idle: ActionState = { ok: true, message: "" };

const Status = ({ state }: { state: ActionState }) =>
  state.message ? (
    <p className={`text-sm ${state.ok ? "text-emerald-600" : "text-destructive"}`} role="status">
      {state.message}
    </p>
  ) : null;

export function SalonForm({ salon }: { salon: Salon }) {
  const [state, formAction, pending] = useActionState(updateSalon, idle);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <Field id="salon-name" label="Salon name">
        <Input id="salon-name" name="name" defaultValue={salon.name} required />
      </Field>
      <Field id="owner-phone" label="Your mobile" hint="We text you here when a client needs you.">
        <Input id="owner-phone" name="ownerPhone" defaultValue={salon.ownerPhone ?? ""} placeholder="+16175550123" />
      </Field>
      <Field id="address" label="Address" className="sm:col-span-2">
        <Input id="address" name="address" defaultValue={salon.address} />
      </Field>
      <Field id="booking-url" label="Booking link" className="sm:col-span-2">
        <Input id="booking-url" name="bookingUrl" type="url" defaultValue={salon.bookingUrl} placeholder="https://…" />
      </Field>
      <Field id="hours" label="Opening hours" hint="One line per day or range.">
        <Textarea id="hours" name="hours" rows={5} defaultValue={salon.hours.join("\n")} />
      </Field>
      <Field id="notes" label="Other info for the AI" hint="Parking, payment, policies — one per line.">
        <Textarea id="notes" name="notes" rows={5} defaultValue={salon.notes.join("\n")} />
      </Field>
      <div className="flex items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save salon info"}
        </Button>
        <Status state={state} />
      </div>
    </form>
  );
}

export function ResolveButton({ id, resolved }: { id: string; resolved: boolean }) {
  const [state, formAction, pending] = useActionState(setMessageResolved, idle);

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="resolved" value={String(!resolved)} />
      {resolved ? (
        <>
          <Badge className="bg-emerald-100 text-emerald-800">
            <Check /> Done
          </Badge>
          <Button type="submit" variant="ghost" size="xs" disabled={pending}>
            <Undo2 /> {pending ? "…" : "Undo"}
          </Button>
        </>
      ) : (
        <>
          <Badge className="bg-amber-100 text-amber-800">Needs you</Badge>
          <Button type="submit" variant="outline" size="xs" disabled={pending}>
            <Check /> {pending ? "…" : "Mark as done"}
          </Button>
        </>
      )}
      {!state.ok && <span className="text-xs text-destructive">{state.message}</span>}
    </form>
  );
}
