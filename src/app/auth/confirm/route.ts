import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Only same-site paths, so the link can't send people to another website.
const safeNext = (next: string | null): string => (next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");

// The reset email links here. Supabase sends either a PKCE `code` or a `token_hash` (custom email templates).
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  try {
    const supabase = await createClient();
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : tokenHash && type
        ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
        : { error: new Error("Missing code") };
    if (error) throw error;
    return NextResponse.redirect(new URL(next, request.url));
  } catch (error) {
    console.error("[auth] Link check failed:", error);
    return NextResponse.redirect(new URL("/forgot-password?expired=1", request.url));
  }
}
