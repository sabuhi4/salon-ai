import { Suspense } from "react";
import { PageHeader } from "@/components/app-shell";
import { loadOwnerSalon, NoSalon } from "../load-salon";
import { TryAssistant } from "../try-assistant";

async function Try() {
  const loaded = await loadOwnerSalon();
  if (loaded.status === "no-salon") return <NoSalon email={loaded.email} />;
  return (
    <>
      <PageHeader title="Try your assistant" description="Text it like a client. You see the same reply a client would get." />
      <TryAssistant />
    </>
  );
}

export default function TryPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <Try />
    </Suspense>
  );
}
