"use client";

import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import { Plus, Trash2 } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Service } from "@/lib/salon";
import { type ActionState, addService, deleteService, updateService } from "./actions";

const idle: ActionState = { ok: true, message: "" };

// A <form> cannot sit inside <tr>, so each row's inputs join its form through the `form` attribute.
const formId = (id: string) => `service-${id}`;
const NEW_FORM_ID = "service-new";

const Status = ({ state }: { state: ActionState }) =>
  state.message ? (
    <p className={`text-xs ${state.ok ? "text-emerald-600" : "text-destructive"}`} role="status">
      {state.message}
    </p>
  ) : null;

function RowActions({ service }: { service: Service }) {
  const [saveState, saveAction, saving] = useActionState(updateService, idle);
  const [deleteState, deleteAction, deleting] = useActionState(deleteService, idle);

  return (
    <form id={formId(service.id)} action={saveAction} className="flex flex-col gap-1">
      <input type="hidden" name="id" value={service.id} />
      <div className="flex flex-col-reverse gap-1 sm:flex-row">
        {/* Save shows once the row is edited or focused; on touch screens tapping an input focuses the row. */}
        <Button
          type="submit"
          variant="outline"
          disabled={saving}
          className="hidden group-focus-within:inline-flex group-data-[dirty=true]:inline-flex sm:invisible sm:inline-flex sm:group-focus-within:visible sm:group-data-[dirty=true]:visible"
        >
          {saving ? "…" : "Save"}
        </Button>
        <Button
          type="submit"
          formAction={deleteAction}
          variant="ghost"
          size="icon"
          disabled={deleting}
          aria-label={`Delete ${service.name}`}
          className="text-muted-foreground transition-opacity hover:text-destructive group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
        >
          <Trash2 />
        </Button>
      </div>
      <Status state={deleteState.ok ? saveState : deleteState} />
    </form>
  );
}

// Module scope keeps features and columns stable between renders, as TanStack Table requires.
const features = tableFeatures({});
const helper = createColumnHelper<typeof features, Service>();
const columns = helper.columns([
  helper.accessor("name", {
    header: "Service",
    cell: ({ row }) => (
      <Input form={formId(row.original.id)} name="name" defaultValue={row.original.name} aria-label="Service name" required />
    ),
  }),
  helper.accessor("price", {
    header: "Price",
    cell: ({ row }) => (
      <Input form={formId(row.original.id)} name="price" defaultValue={row.original.price} aria-label="Price" required />
    ),
  }),
  helper.accessor("minutes", {
    header: "Minutes",
    cell: ({ row }) => (
      <Input
        form={formId(row.original.id)}
        name="minutes"
        type="number"
        min={5}
        max={600}
        defaultValue={row.original.minutes}
        aria-label="Minutes"
        required
      />
    ),
  }),
  helper.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <RowActions service={row.original} />,
  }),
]);

// Fixed widths keep the header, service rows and the add row in the same columns.
const colWidths = ["", "w-20 sm:w-28", "w-16 sm:w-20", "w-16 sm:w-26"];
const cellClass = "py-1 pr-2 align-top last:pr-0";

function AddServiceRow() {
  const [state, formAction, pending] = useActionState(addService, idle);

  return (
    <tr className="border-t">
      <td className={`${cellClass} pt-4`}>
        <Input form={NEW_FORM_ID} name="name" placeholder="New service" aria-label="New service name" required />
      </td>
      <td className={`${cellClass} pt-4`}>
        <Input form={NEW_FORM_ID} name="price" placeholder="$40" aria-label="New service price" required />
      </td>
      <td className={`${cellClass} pt-4`}>
        <Input
          form={NEW_FORM_ID}
          name="minutes"
          type="number"
          min={5}
          max={600}
          placeholder="30"
          aria-label="New service minutes"
          required
        />
      </td>
      <td className={`${cellClass} pt-4`}>
        <form id={NEW_FORM_ID} action={formAction} className="flex flex-col gap-1">
          <Button type="submit" disabled={pending} className="w-full px-2 sm:px-3.5">
            <Plus className="hidden sm:block" /> {pending ? "…" : "Add"}
          </Button>
          <Status state={state} />
        </form>
      </td>
    </tr>
  );
}

export function ServicesTable({ services }: { services: readonly Service[] }) {
  const table = useTable({
    features,
    columns,
    data: services as Service[],
    // Key rows by service id, so deleting one row does not shift typed values into another.
    getRowId: (service) => service.id,
  });

  return (
    <table className="w-full table-fixed border-collapse text-sm">
      <colgroup>
        {colWidths.map((width, index) => (
          <col key={index} className={width} />
        ))}
      </colgroup>
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => (
              <th key={header.id} scope="col" className="pr-2 pb-1 text-left text-xs font-medium text-muted-foreground last:pr-0">
                {header.isPlaceholder ? null : <table.FlexRender header={header} />}
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          // Marks the row as edited so its Save button stays visible.
          <tr key={row.id} className="group" onInput={(e) => (e.currentTarget.dataset.dirty = "true")}>
            {row.getAllCells().map((cell) => (
              <td key={cell.id} className={cellClass}>
                <table.FlexRender cell={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <AddServiceRow />
      </tfoot>
    </table>
  );
}
