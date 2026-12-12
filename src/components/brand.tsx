import Link from "next/link";

export function Brand({ href = "/dashboard" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
      {/* Same mark as the Instagram and Facebook picture. */}
      <svg viewBox="0 0 1080 1080" className="size-8" aria-hidden="true">
        <rect width="1080" height="1080" rx="240" className="fill-primary" />
        <path
          className="fill-primary-foreground"
          d="M378 265h324a118 118 0 0 1 118 118v234a118 118 0 0 1-118 118H500L350 875l28-140a118 118 0 0 1-118-118V383a118 118 0 0 1 118-118z"
        />
        <path className="fill-primary" d="M433 390h58l97 148V390h59v239h-59l-97-147v147h-58z" />
      </svg>
      Northfield Labs
    </Link>
  );
}
