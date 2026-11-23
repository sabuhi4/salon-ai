"use client";

import { Inbox, MessageSquareText, Settings, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Inbox", icon: Inbox },
  { href: "/dashboard/try", label: "Try it", icon: MessageSquareText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

const ADMIN_ITEM = { href: "/admin", label: "Admin", icon: ShieldCheck } as const;

const isActive = (pathname: string, href: string): boolean =>
  href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

// Desktop side menu links. Operators also get Admin.
export function SideNav({ isAdmin }: Readonly<{ isAdmin: boolean }>) {
  const pathname = usePathname();
  const items = isAdmin ? [...NAV_ITEMS, ADMIN_ITEM] : NAV_ITEMS;
  return (
    <nav aria-label="Main" className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground",
              active && "bg-white text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.04)]",
            )}
          >
            <Icon className={cn("size-4", active && "text-primary")} strokeWidth={1.75} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

// Phone tab bar, fixed to the bottom of the screen.
export function TabBar({ isAdmin }: Readonly<{ isAdmin: boolean }>) {
  const pathname = usePathname();
  const items = isAdmin ? [...NAV_ITEMS, ADMIN_ITEM] : NAV_ITEMS;
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground",
              active && "text-primary",
            )}
          >
            <Icon className="size-5" strokeWidth={active ? 2 : 1.75} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
