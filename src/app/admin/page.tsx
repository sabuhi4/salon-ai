import { LogOut } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { Brand } from "@/components/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminUser } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { type Topic, TOPICS } from "../support/topics";
import { AddSalonForm, CloseTicketButton, SalonNumbersForm } from "./forms";

type Db = ReturnType<typeof createAdminClient>;

const SalonRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  owner_id: z.string(),
  twilio_number: z.string().nullable(),
  owner_phone: z.string().nullable(),
  created_at: z.string(),
  messages: z.array(z.object({ count: z.number() })),
});

const TicketRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  contact: z.string(),
  topic: z.string(),
  message: z.string(),
  status: z.enum(["open", "closed"]),
  created_at: z.string(),
});

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "America/New_York" });

const topicLabel = (topic: string): string => (topic in TOPICS ? TOPICS[topic as Topic] : topic);

// `null` means the query failed; the card then shows an error instead of an empty list.
const loadSalons = async (db: Db) => {
  try {
    const { data, error } = await db
      .from("salons")
      .select("id, name, owner_id, twilio_number, owner_phone, created_at, messages(count)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return z.array(SalonRowSchema).parse(data);
  } catch (error) {
    console.error("[admin] Loading salons failed:", error);
    return null;
  }
};

// Owner emails live in Supabase Auth, not in `salons`. A handful of salons fits in one page.
const loadOwnerEmails = async (db: Db): Promise<Map<string, string>> => {
  try {
    const { data, error } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) throw error;
    return new Map(data.users.map((user) => [user.id, user.email ?? ""]));
  } catch (error) {
    console.error("[admin] Loading owner emails failed:", error);
    return new Map();
  }
};

const loadTickets = async (db: Db) => {
  try {
    // "open" sorts after "closed", so descending puts open tickets first.
    const { data, error } = await db
      .from("support_tickets")
      .select("id, name, contact, topic, message, status, created_at")
      .order("status", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return z.array(TicketRowSchema).parse(data);
  } catch (error) {
    console.error("[admin] Loading tickets failed:", error);
    return null;
  }
};

async function Admin() {
  // Render only at request time: the Supabase client reads the clock to check token expiry.
  await connection();
  const { user, isAdmin } = await getAdminUser();
  if (!user) redirect("/login");
  if (!isAdmin) notFound();

  const db = createAdminClient();
  const [salons, ownerEmails, tickets] = await Promise.all([loadSalons(db), loadOwnerEmails(db), loadTickets(db)]);

  return (
    <>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Admin</h1>
        <p className="text-sm text-muted-foreground">Add salons, set Twilio numbers and answer support tickets.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add salon</CardTitle>
          <CardDescription>Creates the salon and emails the owner an invite link.</CardDescription>
        </CardHeader>
        <CardContent>
          <AddSalonForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Salons</CardTitle>
          <CardDescription>Twilio number routes calls and texts to the salon. Owners cannot change it.</CardDescription>
        </CardHeader>
        <CardContent>
          {salons === null ? (
            <p className="text-sm text-destructive">Could not load salons. Please refresh the page.</p>
          ) : salons.length === 0 ? (
            <p className="text-sm text-muted-foreground">No salons yet.</p>
          ) : (
            <ul className="flex flex-col divide-y">
              {salons.map((salon) => (
                <li key={salon.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium">{salon.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {ownerEmails.get(salon.owner_id) || "Owner email unknown"} · {salon.messages[0]?.count ?? 0}{" "}
                      messages · added {formatDate(salon.created_at)}
                    </p>
                  </div>
                  <SalonNumbersForm id={salon.id} twilioNumber={salon.twilio_number} ownerPhone={salon.owner_phone} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Support tickets</CardTitle>
          <CardDescription>Messages from the public support page. Open tickets are first.</CardDescription>
        </CardHeader>
        <CardContent>
          {tickets === null ? (
            <p className="text-sm text-destructive">Could not load support tickets. Please refresh the page.</p>
          ) : tickets.length === 0 ? (
            <p className="text-sm text-muted-foreground">No support tickets yet.</p>
          ) : (
            <ul className="flex flex-col divide-y">
              {tickets.map((ticket) => (
                <li key={ticket.id} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {ticket.status === "open" ? (
                        <Badge className="bg-amber-100 text-amber-800">Open</Badge>
                      ) : (
                        <Badge variant="secondary">Closed</Badge>
                      )}
                      <span className="text-sm font-medium">{topicLabel(ticket.topic)}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(ticket.created_at)}</span>
                    </div>
                    {ticket.status === "open" && <CloseTicketButton id={ticket.id} />}
                  </div>
                  {/* Public input: plain text only, never HTML or links. */}
                  <p className="text-xs text-muted-foreground break-all">
                    {ticket.name} · {ticket.contact}
                  </p>
                  <p className="text-sm whitespace-pre-wrap break-words">{ticket.message}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}

export default function AdminPage() {
  return (
    <div className="flex flex-1 flex-col bg-muted/40">
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <Brand href="/admin" />
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm">
              <LogOut /> Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <Admin />
        </Suspense>
      </main>
    </div>
  );
}
