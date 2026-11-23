import { LogOut } from "lucide-react";
import { connection } from "next/server";
import { type ReactNode, Suspense } from "react";
import { signOut } from "@/app/login/actions";
import { SideNav, TabBar } from "@/components/app-nav";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { getAdminUser } from "@/lib/admin";

// Only operators see the Admin link. It is a convenience: /admin checks access itself.
const loadIsAdmin = async (): Promise<boolean> => {
  await connection();
  try {
    return (await getAdminUser()).isAdmin;
  } catch {
    // Missing admin config or a failed user lookup hides the link; the page still works.
    return false;
  }
};

async function Nav({ kind }: Readonly<{ kind: "side" | "tabs" }>) {
  const isAdmin = await loadIsAdmin();
  return kind === "side" ? <SideNav isAdmin={isAdmin} /> : <TabBar isAdmin={isAdmin} />;
}

const SignOutButton = ({ className }: { className?: string }) => (
  <form action={signOut} className={className}>
    <Button type="submit" variant="ghost" size="sm" className="w-full justify-start text-muted-foreground">
      <LogOut /> Sign out
    </Button>
  </form>
);

// Owner app frame: side menu on desktop, top bar + bottom tab bar on phones.
export function AppShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="app flex min-h-dvh flex-1 bg-background text-foreground">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar px-3 py-5 md:flex">
        <div className="px-2.5">
          <Brand />
        </div>
        <Suspense fallback={null}>
          <Nav kind="side" />
        </Suspense>
        <SignOutButton className="mt-auto" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-white/95 px-4 backdrop-blur md:hidden">
          <Brand />
          <SignOutButton />
        </header>
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 pt-6 pb-28 md:px-10 md:pt-10 md:pb-16">
          {children}
        </main>
      </div>

      <Suspense fallback={null}>
        <Nav kind="tabs" />
      </Suspense>
    </div>
  );
}

// Page title row: one heading, one plain line under it, optional action on the right.
export function PageHeader({
  title,
  description,
  action,
}: Readonly<{ title: string; description?: ReactNode; action?: ReactNode }>) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-[1.75rem]">{title}</h1>
        {description && <p className="text-[0.9375rem] text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
