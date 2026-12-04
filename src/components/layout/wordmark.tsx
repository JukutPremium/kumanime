import Image from "next/image";
import { SITE } from "@/lib/site";

/** Logo mark plus the brand name, second half in the accent colour. */
export function Wordmark({ className }: { className?: string }) {
  const cut = Math.max(1, Math.ceil(SITE.name.length / 2));
  return (
    <span className="inline-flex items-center gap-2">
      <Image src="/logo.png" alt="" width={28} height={28} className="size-7" priority />
      <span className={className}>
        {SITE.name.slice(0, cut)}
        <span className="text-primary">{SITE.name.slice(cut)}</span>
      </span>
    </span>
  );
}
