"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NavIcon from "@/components/layout/nav-icon";
import { isActiveTab } from "@/components/layout/nav-active";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** "Daftar saya" pill at the far right of the desktop header. */
export default function MyListLink() {
  const pathname = usePathname();
  const { t } = useI18n();
  const active = isActiveTab(pathname, "/bookmark");

  return (
    <Link
      href="/bookmark"
      data-tour="bookmark"
      aria-current={active ? "page" : undefined}
      className={cn(
        "press hidden h-10 shrink-0 items-center gap-2 rounded-full bg-card px-3.5 text-sm lg:flex",
        active ? "bg-primary/15 font-semibold text-primary" : "text-foreground/85 hover:bg-accent"
      )}
    >
      <NavIcon name="bookmark" className="size-4" />
      {t.nav.myList}
    </Link>
  );
}
