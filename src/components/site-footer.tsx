import Link from "next/link";

export function SiteFooter() {
  return (
    <nav className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
      <Link href="/" className="py-3.5 hover:text-foreground hover:underline">Home</Link>
      <Link href="/privacy" className="py-3.5 hover:text-foreground hover:underline">Privacy</Link>
      <Link href="/terms" className="py-3.5 hover:text-foreground hover:underline">Terms</Link>
      <Link href="/support" className="py-3.5 hover:text-foreground hover:underline">Support</Link>
      <Link href="/login" className="py-3.5 hover:text-foreground hover:underline">Owner login</Link>
    </nav>
  );
}
