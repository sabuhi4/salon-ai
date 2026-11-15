"use client";

import { Check, Send, Star, Undo2 } from "lucide-react";
import { useActionState, useState } from "react";
import { Field } from "@/components/field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type OutreachStatus, shortDate } from "@/lib/outreach";
import { buildMissedCallText, MISSED_CALL_MAX, type Salon, STOP_LINE } from "@/lib/salon";
import { type ActionState, askForReview, sendWinBack, setAiPaused, setMessageResolved, setMissedCallText, updateSalon } from "./actions";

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
      <Field
        id="review-url"
        label="Review link"
        hint="Your Google (or other) review page. Used by “Ask for a review”."
        className="sm:col-span-2"
      >
        <Input id="review-url" name="reviewUrl" type="url" defaultValue={salon.reviewUrl} placeholder="https://g.page/r/…" />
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

export function AiSwitch({ paused, hasOwnerPhone }: { paused: boolean; hasOwnerPhone: boolean }) {
  const [state, formAction, pending] = useActionState(setAiPaused, idle);

  return (
    <form action={formAction} className="flex flex-col gap-2 rounded-lg border bg-card p-4">
      <input type="hidden" name="paused" value={String(!paused)} />
      <div className="flex flex-wrap items-center gap-3">
        {paused ? (
          <Badge className="bg-amber-100 text-amber-800">AI is paused</Badge>
        ) : (
          <Badge className="bg-emerald-100 text-emerald-800">AI is on</Badge>
        )}
        <Button type="submit" variant={paused ? "default" : "outline"} size="sm" disabled={pending}>
          {pending ? "Saving…" : paused ? "Turn AI back on" : "Pause AI"}
        </Button>
        <Status state={state} />
      </div>
      {paused && (
        <p className="text-sm text-muted-foreground">
          Clients get the missed-call text, but the AI does not answer texts. We text you each new message.
        </p>
      )}
      {paused && !hasOwnerPhone && (
        <p className="text-sm text-amber-700 dark:text-amber-400">Add your mobile in Salon info so we can text you.</p>
      )}
    </form>
  );
}

export function MissedCallForm({ salon }: { salon: Salon }) {
  const [state, formAction, pending] = useActionState(setMissedCallText, idle);
  const [text, setText] = useState(salon.missedCallText);
  const defaultText = buildMissedCallText({ ...salon, missedCallText: "" });
  const preview = buildMissedCallText({ ...salon, missedCallText: text });

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field id="missed-call-text" label="Your text" hint={`Leave empty to use the default. We add "${STOP_LINE}" at the end.`}>
        <Textarea
          id="missed-call-text"
          name="missedCallText"
          rows={4}
          maxLength={MISSED_CALL_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={defaultText}
        />
      </Field>
      <p className="-mt-2 text-xs text-muted-foreground tabular-nums">
        {text.trim().length} / {MISSED_CALL_MAX}
      </p>
      <div className="rounded-lg border bg-muted/50 p-3">
        <p className="mb-1 text-xs font-medium text-muted-foreground">Clients get:</p>
        <p className="text-sm whitespace-pre-wrap">{preview}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save text"}
        </Button>
        <Button
          type="submit"
          name="reset"
          value="true"
          variant="outline"
          disabled={pending || (!text && !salon.missedCallText)}
          onClick={() => setText("")}
        >
          Use default text
        </Button>
        <Status state={state} />
      </div>
    </form>
  );
}

// Shown under each client conversation; the server action checks every rule again.
export function ReviewAskButton({ clientPhone, status }: { clientPhone: string; status: OutreachStatus }) {
  const [state, formAction, pending] = useActionState(askForReview, idle);

  const note =
    status.state === "no-link" ? (
      <>
        Add a <a href="#salon-info" className="underline underline-offset-2">review link</a> to ask for reviews.
      </>
    ) : status.state === "opted-out" ? (
      "Opted out of texts."
    ) : status.state === "sent-recently" ? (
      `Review asked ${shortDate(status.sentAt)}.`
    ) : null;

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
      <input type="hidden" name="clientPhone" value={clientPhone} />
      {note ?? (
        <Button type="submit" variant="outline" size="sm" disabled={pending || (state.ok && Boolean(state.message))}>
          <Star /> {pending ? "Sending…" : "Ask for a review"}
        </Button>
      )}
      <Status state={state} />
    </form>
  );
}

export function WinBackButton({ clientPhone }: { clientPhone: string }) {
  const [state, formAction, pending] = useActionState(sendWinBack, idle);
  const sent = state.ok && Boolean(state.message);

  return (
    <form action={formAction} className="ml-auto flex flex-wrap items-center gap-2">
      <input type="hidden" name="clientPhone" value={clientPhone} />
      <Status state={state} />
      {!sent && (
        <Button type="submit" variant="outline" size="sm" disabled={pending}>
          <Send /> {pending ? "Sending…" : "Send come-back text"}
        </Button>
      )}
    </form>
  );
}
