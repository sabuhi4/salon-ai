import Link from "next/link";

export function SiteFooter() {
  return (
    <nav className="flex gap-4 text-xs text-muted-foreground">
      <Link href="/" className="hover:text-foreground hover:underline">Home</Link>
      <Link href="/privacy" className="hover:text-foreground hover:underline">Privacy</Link>
      <Link href="/terms" className="hover:text-foreground hover:underline">Terms</Link>
      <Link href="/support" className="hover:text-foreground hover:underline">Support</Link>
      <Link href="/login" className="hover:text-foreground hover:underline">Owner login</Link>
    </nav>
  );
}
