import { LogOut } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { signOut } from "@/app/login/actions";
import { Brand } from "@/components/brand";
import { Button, buttonVariants } from "@/components/ui/button";
import { getAdminUser } from "@/lib/admin";

type Page = "dashboard" | "admin";

// Dashboard sections, in page order. They sit in their own row (scrolls sideways on phones):
// six links do not fit next to the brand in the 768px bar. Full paths so they also work from /admin.
const SECTION_LINKS = [
  { href: "/dashboard#overview", label: "Overview" },
  { href: "/dashboard#conversations", label: "Conversations" },
  { href: "/dashboard#win-back", label: "Win back" },
  { href: "/dashboard#missed-call", label: "Missed-call text" },
  { href: "/dashboard#services", label: "Services" },
  { href: "/dashboard#salon-info", label: "Salon info" },
  { href: "/dashboard#try-assistant", label: "Try it" },
] as const;

const linkClass = buttonVariants({ variant: "ghost", size: "sm" });

// Only operators see this link. It is a convenience: /admin checks access itself.
// It reads the session, so it renders at request time inside its own Suspense.
async function AdminLink({ page }: Readonly<{ page: Page }>) {
  await connection();
  try {
    const { isAdmin } = await getAdminUser();
    if (!isAdmin) return null;
  } catch {
    // Missing admin config or a failed user lookup hides the link; the page still works.
    return null;
  }
  return (
    <Link href="/admin" className={linkClass} aria-current={page === "admin" ? "page" : undefined}>
      Admin
    </Link>
  );
}

export function AppHeader({ page }: Readonly<{ page: Page }>) {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-x-2 px-4">
        <div className="flex h-14 shrink-0 items-center whitespace-nowrap">
          <Brand href={page === "admin" ? "/admin" : "/dashboard"} />
        </div>
        <nav
          aria-label="Main"
          className="order-last -mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto overflow-y-hidden px-4 pb-2"
        >
          {SECTION_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass}>
              {link.label}
            </Link>
          ))}
          <Suspense fallback={null}>
            <AdminLink page={page} />
          </Suspense>
        </nav>
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="sm">
            <LogOut /> Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
