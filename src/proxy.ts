import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getAdminEnv } from "@/lib/env";

// Refreshes the Supabase session cookie and sends signed-out visitors of /dashboard or /admin to /login.
// This is an optimistic check only; every page and Server Action checks the user again.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  // Cache headers Supabase sends with refreshed session cookies (for example Cache-Control: no-store).
  let sessionHeaders: Record<string, string> = {};

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        sessionHeaders = headers;
        Object.entries(headers).forEach(([header, value]) => response.headers.set(header, value));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();

  const { pathname } = request.nextUrl;
  if (!data?.claims && (pathname.startsWith("/dashboard") || pathname.startsWith("/admin"))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Signed-in users who are not operators get a real 404 at /admin. The page checks again
  // (confirmed email too); it cannot set the status itself because it streams inside Suspense.
  const email = typeof data?.claims?.email === "string" ? data.claims.email.toLowerCase() : "";
  if (data?.claims && pathname.startsWith("/admin") && !getAdminEnv().ADMIN_EMAILS.includes(email)) {
    const notFound = NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
    response.cookies.getAll().forEach((cookie) => notFound.cookies.set(cookie));
    // Only the Supabase headers: response.headers also holds Next internals like x-middleware-next.
    Object.entries(sessionHeaders).forEach(([header, value]) => notFound.headers.set(header, value));
    return notFound;
  }
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/reset-password", "/auth/:path*"],
};
