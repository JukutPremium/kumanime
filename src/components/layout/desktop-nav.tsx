"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV } from "@/lib/site";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import NavIcon from "@/components/layout/nav-icon";
import { isActiveTab } from "@/components/layout/nav-active";

/** Pill tabs in the header, desktop only. The mobile equivalent is the bottom bar. */
export default function DesktopNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav aria-label={t.nav.menu} className="ml-2 hidden items-center gap-1 lg:flex">
      {PRIMARY_NAV.filter((item) => item.icon !== "bookmark").map((item) => {
        const active = isActiveTab(pathname, item.href);
        const label = (item.key && (t.nav as Record<string, string>)[item.key]) || item.label;
        return (
          <Link
            key={item.href}
            href={item.href}
            data-tour={
              item.key === "anime" ? "nav-anime" : item.key === "comic" ? "nav-comic" : undefined
            }
            aria-current={active ? "page" : undefined}
            className={cn(
              "press flex h-[38px] items-center gap-2 rounded-full px-3.5 text-sm",
              active
                ? "bg-primary/15 font-semibold text-primary"
                : "text-muted-foreground hover:bg-card hover:text-foreground"
            )}
          >
            <NavIcon name={item.icon} className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
