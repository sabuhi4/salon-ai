import { timingSafeEqual } from "node:crypto";
import { logMessage } from "@/lib/db";
import { getCronEnv, getEnv } from "@/lib/env";
import { buildSummary, getActivitySince, SUMMARY_PHONE } from "@/lib/summary";
import { sendSms } from "@/lib/twilio";

const DAY_MS = 24 * 60 * 60 * 1000;

const isAuthorized = (header: string | null): boolean => {
  const expected = Buffer.from(`Bearer ${getCronEnv().CRON_SECRET}`);
  const actual = Buffer.from(header ?? "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

// Called once a day by Vercel Cron (see vercel.json): texts each owner a summary of the last 24 hours.
export async function GET(request: Request): Promise<Response> {
  // Read the header outside try/catch: at build time it stops prerendering by throwing.
  const authorization = request.headers.get("authorization");
  try {
    if (!isAuthorized(authorization)) {
      return new Response("Unauthorized", { status: 401 });
    }

    const dashboardUrl = new URL("/dashboard", getEnv().PUBLIC_BASE_URL).toString();
    const salons = await getActivitySince(new Date(Date.now() - DAY_MS));

    const results = await Promise.all(
      salons.map(async (salon) => {
        const text = buildSummary(salon, dashboardUrl);
        if (!text) return { salon: salon.name, status: "no activity" };

        const sent = await sendSms({ from: salon.twilio_number, to: salon.owner_phone, body: text });
        if (!sent.ok) console.error(`[cron] Summary for ${salon.name} failed:`, sent.error);
        await logMessage({ salonId: salon.id, direction: "owner", clientPhone: SUMMARY_PHONE, body: text });
        return { salon: salon.name, status: sent.ok ? "sent" : "failed" };
      }),
    );

    return Response.json({ ok: true, results });
  } catch (error) {
    console.error("[cron] Summary job failed:", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
