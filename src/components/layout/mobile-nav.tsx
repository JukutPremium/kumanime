"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ANIME_LINKS, COMIC_LINKS, PRIMARY_NAV, type NavLink } from "@/lib/site";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import LanguageSwitcher from "@/components/layout/language-switcher";
import NavIcon from "@/components/layout/nav-icon";
import { usePathname } from "next/navigation";
import { isActiveTab, stripLocale } from "@/components/layout/nav-active";
import { Wordmark } from "@/components/layout/wordmark";

/**
 * Drawer menu (hamburger, below `lg`). It repeats the primary tabs and adds the
 * sub-pages of each section, plus the language choice.
 *
 * The nav list is the one flex child carrying `min-h-0 overflow-y-auto`, so it
 * scrolls on short screens while the header stays fixed above it.
 */
export default function MobileNav({ genres = [] }: { genres?: { slug: string; name: string }[] }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const label = (key: string | undefined, fallback: string) =>
    (key && (t.nav as Record<string, string>)[key]) || fallback;

  const subActive = (href: string) => stripLocale(pathname) === href;

  const group = (title: string, links: readonly NavLink[]) => (
    <div className="px-3 pt-4">
      <h3 className="px-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </h3>
      <ul className="mt-2 grid gap-0.5">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "press flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-accent",
                subActive(item.href) ? "font-semibold text-primary" : "text-foreground/90"
              )}
            >
              {label(item.key, item.label)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={t.nav.menu}
          className="press -ml-1 grid size-11 shrink-0 place-items-center rounded-xl bg-card hover:bg-accent lg:hidden"
        >
          <Menu className="size-5" aria-hidden />
        </button>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="flex w-[min(85vw,20rem)] flex-col gap-0 bg-card p-0"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <SheetHeader className="h-16 shrink-0 justify-center border-b px-4 py-0 pr-12">
          <SheetTitle className="text-left text-2xl font-semibold tracking-tight">
            <Wordmark />
          </SheetTitle>
        </SheetHeader>

        <nav
          aria-label={t.nav.menu}
          className="min-h-0 flex-1 scrollbar-thin overflow-y-auto overscroll-contain pb-6"
        >
          <ul className="grid gap-1 p-3">
            {PRIMARY_NAV.map((item) => {
              const active = isActiveTab(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "press flex h-12 items-center gap-3 rounded-xl px-3 text-base",
                      active ? "bg-primary/15 font-semibold text-primary" : "hover:bg-accent"
                    )}
                  >
                    <NavIcon name={item.icon} className="size-5" />
                    {label(item.key, item.label)}
                  </Link>
                </li>
              );
            })}
          </ul>

          {genres.length ? (
            <div className="px-4 pt-3">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {t.ui.genre}
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {genres.slice(0, 24).map((genre) => (
                  <li key={genre.slug}>
                    <Link
                      href={`/genres/${genre.slug}`}
                      onClick={() => setOpen(false)}
                      className="press inline-flex h-9 items-center rounded-full bg-foreground/5 px-3 text-sm ring-1 ring-foreground/10 hover:text-primary"
                    >
                      {genre.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {group(t.nav.anime, ANIME_LINKS)}
          {group(t.nav.comic, COMIC_LINKS)}

          <div className="px-4 pt-6">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {t.nav.language}
            </h3>
            <div className="mt-2">
              <LanguageSwitcher inline />
            </div>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
