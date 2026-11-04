"use client";

import { useActionState } from "react";
import type { Salon, Service } from "@/lib/salon";
import {
  type ActionState,
  addService,
  deleteService,
  setMessageResolved,
  updateSalon,
  updateService,
} from "./actions";

const idle: ActionState = { ok: true, message: "" };

const Status = ({ state }: { state: ActionState }) =>
  state.message ? (
    <p className={`text-sm ${state.ok ? "text-green-600" : "text-red-600"}`} role="status">
      {state.message}
    </p>
  ) : null;

export function SalonForm({ salon }: { salon: Salon }) {
  const [state, formAction, pending] = useActionState(updateSalon, idle);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <label className="field">
        Salon name
        <input name="name" defaultValue={salon.name} required className="input" />
      </label>
      <label className="field">
        Your mobile (for alerts)
        <input name="ownerPhone" defaultValue={salon.ownerPhone ?? ""} placeholder="+16175550123" className="input" />
      </label>
      <label className="field sm:col-span-2">
        Address
        <input name="address" defaultValue={salon.address} className="input" />
      </label>
      <label className="field sm:col-span-2">
        Booking link
        <input name="bookingUrl" type="url" defaultValue={salon.bookingUrl} placeholder="https://…" className="input" />
      </label>
      <label className="field">
        Opening hours (one per line)
        <textarea name="hours" rows={5} defaultValue={salon.hours.join("\n")} className="input" />
      </label>
      <label className="field">
        Other info for the AI (one per line)
        <textarea name="notes" rows={5} defaultValue={salon.notes.join("\n")} className="input" />
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : "Save salon info"}
        </button>
        <Status state={state} />
      </div>
    </form>
  );
}

export function ServiceRow({ service }: { service: Service }) {
  const [saveState, saveAction, saving] = useActionState(updateService, idle);
  const [deleteState, deleteAction, deleting] = useActionState(deleteService, idle);

  return (
    <li className="flex flex-col gap-1">
      <form action={saveAction} className="grid grid-cols-[1fr_6rem_4.5rem] gap-2 sm:grid-cols-[1fr_7rem_5rem_auto_auto]">
        <input type="hidden" name="id" value={service.id} />
        <input name="name" defaultValue={service.name} aria-label="Service name" required className="input" />
        <input name="price" defaultValue={service.price} aria-label="Price" required className="input" />
        <input name="minutes" type="number" min={5} max={600} defaultValue={service.minutes} aria-label="Minutes" required className="input" />
        <button type="submit" disabled={saving} className="btn-secondary">
          {saving ? "…" : "Save"}
        </button>
        <button type="submit" formAction={deleteAction} disabled={deleting} className="btn-danger">
          {deleting ? "…" : "Delete"}
        </button>
      </form>
      <Status state={deleteState.ok ? saveState : deleteState} />
    </li>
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
          <span className="rounded bg-green-100 px-1.5 py-0.5 text-green-800">Done ✓</span>
          <button type="submit" disabled={pending} className="text-xs text-neutral-500 underline">
            {pending ? "…" : "Undo"}
          </button>
        </>
      ) : (
        <>
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">Needs you</span>
          <button type="submit" disabled={pending} className="btn-secondary px-2 py-0.5 text-xs">
            {pending ? "…" : "Mark as done"}
          </button>
        </>
      )}
      {!state.ok && <span className="text-xs text-red-600">{state.message}</span>}
    </form>
  );
}

export function AddServiceForm() {
  const [state, formAction, pending] = useActionState(addService, idle);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <div className="grid grid-cols-[1fr_6rem_4.5rem] gap-2 sm:grid-cols-[1fr_7rem_5rem_auto]">
        <input name="name" placeholder="New service" aria-label="New service name" required className="input" />
        <input name="price" placeholder="$40" aria-label="New service price" required className="input" />
        <input name="minutes" type="number" min={5} max={600} placeholder="30" aria-label="New service minutes" required className="input" />
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "…" : "Add"}
        </button>
      </div>
      <Status state={state} />
    </form>
  );
}
