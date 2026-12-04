"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/i18n/dictionaries";
import { stripLocale } from "@/components/layout/nav-active";
import { useI18n } from "@/lib/i18n/client";

/**
 * One-tap language button for the header (desktop only; phones use the drawer).
 *
 * It is a plain link to the same page in the next locale, so it prefetches,
 * is crawlable and keeps every locale statically generated.
 */
export default function LanguageToggle() {
  const { locale, t } = useI18n();
  const pathname = usePathname();

  const next: Locale = LOCALES[(LOCALES.indexOf(locale) + 1) % LOCALES.length];
  const base = stripLocale(pathname);
  const href = next === DEFAULT_LOCALE ? base : base === "/" ? `/${next}` : `/${next}${base}`;

  return (
    <Link
      href={href}
      hrefLang={next}
      aria-label={t.nav.language}
      title={t.ui.switchLang}
      className="press hidden h-11 shrink-0 items-center gap-1.5 rounded-xl bg-card px-3 text-xs font-semibold hover:bg-accent lg:flex"
    >
      <Globe className="size-4" aria-hidden />
      <span>{locale.toUpperCase()}</span>
    </Link>
  );
}
