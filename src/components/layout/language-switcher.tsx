"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Languages } from "lucide-react";
import { DEFAULT_LOCALE, LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n/dictionaries";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/**
 * Switching language is a navigation, not a state change.
 *
 * Each locale is its own statically generated URL, so these are plain links,
 * they prefetch, they work in a new tab, they are crawlable, and the target
 * page arrives already rendered in the right language.
 *
 * `inline` renders a segmented control (used in the mobile drawer); the default
 * is an icon button that opens a small menu (used in the header).
 */
export default function LanguageSwitcher({ inline = false }: { inline?: boolean }) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  /** Strip any existing prefix, then apply the new one. Default stays bare. */
  const hrefFor = (next: Locale) => {
    let base = pathname || "/";
    for (const option of LOCALES) {
      if (base === `/${option}`) base = "/";
      else if (base.startsWith(`/${option}/`)) base = base.slice(`/${option}`.length);
    }
    if (next === DEFAULT_LOCALE) return base;
    return base === "/" ? `/${next}` : `/${next}${base}`;
  };

  if (inline) {
    return (
      <div role="group" aria-label={t.nav.language} className="bg-background inline-flex rounded-xl border p-1 text-sm">
        {LOCALES.map((option) => (
          <Link
            key={option}
            href={hrefFor(option)}
            hrefLang={option}
            aria-current={option === locale ? "true" : undefined}
            className={cn(
              "press flex h-9 items-center rounded-lg px-3",
              option === locale ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground hover:bg-accent",
            )}
          >
            {LOCALE_NAMES[option]}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={t.nav.language}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className="press bg-card hover:bg-accent flex h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
      >
        <Languages className="size-4" aria-hidden />
        <span className="hidden xl:inline">{locale.toUpperCase()}</span>
      </button>

      <ul
        className={cn(
          "bg-popover absolute top-full right-0 z-50 mt-1 w-44 overflow-hidden rounded-xl border p-1 transition-[opacity,transform] duration-200 ease-[var(--ease-out)]",
          open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        {LOCALES.map((option) => (
          <li key={option}>
            <Link
              href={hrefFor(option)}
              hrefLang={option}
              onClick={() => setOpen(false)}
              aria-current={option === locale ? "true" : undefined}
              className={cn(
                "press block rounded-lg px-3 py-2 text-sm",
                option === locale ? "bg-primary text-primary-foreground font-semibold" : "hover:bg-accent",
              )}
            >
              {LOCALE_NAMES[option]}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
