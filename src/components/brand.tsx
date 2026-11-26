import { MessageCircleHeart } from "lucide-react";
import Link from "next/link";

export function Brand({ href = "/dashboard" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <MessageCircleHeart className="size-4.5" />
      </span>
      Northfield Labs
    </Link>
  );
}
