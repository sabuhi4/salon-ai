import { type ReactNode, Suspense } from "react";
import { PageHeader } from "@/components/app-shell";
import { MissedCallForm, SalonForm } from "../forms";
import { loadOwnerSalon, NoSalon } from "../load-salon";
import { ServicesTable } from "../services-table";

// One settings group: title and a plain line on the left, the form on the right (stacked on phones).
const Group = ({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) => (
  <section id={id} aria-labelledby={`${id}-title`} className="grid scroll-mt-20 gap-4 border-t pt-8 first:border-t-0 first:pt-0 lg:grid-cols-[14rem_1fr] lg:gap-10">
    <div className="flex flex-col gap-1">
      <h2 id={`${id}-title`} className="font-semibold">
        {title}
      </h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    <div className="min-w-0">{children}</div>
  </section>
);

async function Settings() {
  const loaded = await loadOwnerSalon();
  if (loaded.status === "no-salon") return <NoSalon email={loaded.email} />;
  const { salon } = loaded;
  return (
    <>
      <PageHeader title="Settings" description="What the AI knows about your salon, and what it texts." />
      <div className="flex flex-col gap-8">
        <Group id="salon-info" title="Salon info" description="Name, address, hours and links. The AI answers only from these facts.">
          <SalonForm salon={salon} />
        </Group>
        <Group id="services" title="Services and prices" description="The AI quotes these prices to clients.">
          <ServicesTable services={salon.services} />
        </Group>
        <Group id="missed-call" title="Missed-call text" description="What a client gets when you miss their call.">
          <MissedCallForm salon={salon} />
        </Group>
      </div>
    </>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <Settings />
    </Suspense>
  );
}
