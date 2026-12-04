"use client";

import Link from "next/link";
import { ChevronUp } from "lucide-react";
import { ANIME_LINKS, COMIC_LINKS, SITE, type NavLink } from "@/lib/site";
import TourTrigger from "@/components/onboarding/tour-trigger";
import LanguageSwitcher from "@/components/layout/language-switcher";
import ThemeToggle from "@/components/layout/theme-toggle";
import { Wordmark } from "@/components/layout/wordmark";
import { useI18n } from "@/lib/i18n/client";

export default function SiteFooter() {
  const { t } = useI18n();

  /** Nav entries carry a dictionary key; the Indonesian label is the fallback. */
  const label = (item: { key?: string; label: string }) =>
    (item.key && (t.nav as Record<string, string>)[item.key]) || item.label;

  const column = (title: string, links: readonly NavLink[]) => (
    <nav aria-label={title}>
      <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </h3>
      <ul className="mt-3 grid text-sm">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block py-1.5 text-foreground/80 transition-colors hover:text-primary"
            >
              {label(item)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <footer className="mt-20 border-t bg-card/60">
      <div className="gutter mx-auto grid max-w-[1800px] gap-10 pt-12 pb-10 lg:grid-cols-[1.3fr_2fr] lg:gap-16">
        <div>
          <Link href="/" className="text-3xl font-semibold tracking-tight">
            <Wordmark />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {SITE.description}
          </p>
          <div className="mt-7">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {t.nav.language}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <LanguageSwitcher inline />
              <ThemeToggle />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
          {column(t.pages.footer.explore, ANIME_LINKS)}
          {column(t.nav.comic, COMIC_LINKS)}
          <div className="col-span-2 sm:col-span-1">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {t.pages.footer.project}
            </h3>
            <ul className="mt-3 grid text-sm">
              <li>
                <a
                  href={SITE.github}
                  className="block py-1.5 text-foreground/80 transition-colors hover:text-primary"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t.pages.footer.sourceCode}
                </a>
              </li>
              <li>
                <TourTrigger />
              </li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t.pages.footer.disclaimer}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t">
        <div className="gutter mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-3 py-4 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {SITE.name} · {t.pages.footer.license}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="press inline-flex h-9 items-center gap-1.5 rounded-lg px-3 hover:bg-accent hover:text-foreground"
          >
            <ChevronUp className="size-4" aria-hidden />
            {t.ui.toTop}
          </button>
        </div>
      </div>
    </footer>
  );
}
