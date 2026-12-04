import Link from "next/link";
import MobileNav from "@/components/layout/mobile-nav";
import DesktopNav from "@/components/layout/desktop-nav";
import HeaderSearch from "@/components/layout/header-search";
import RandomButton from "@/components/layout/random-button";
import LanguageToggle from "@/components/layout/language-toggle";
import MyListLink from "@/components/layout/my-list-link";
import { Wordmark } from "@/components/layout/wordmark";
import { getGenres } from "@/services/anime";

/**
 * Server component: the navigation ships as HTML, which gives crawlers a
 * complete internal link graph on every page.
 *
 * Layout, left to right: menu (phones) · wordmark · tabs (desktop) · search ·
 * random · language (desktop) · "My list" (desktop).
 */
export default async function SiteHeader() {
  const genres = (await getGenres().catch(() => [])).flatMap((genre) =>
    genre.slug && genre.name ? [{ slug: genre.slug, name: genre.name }] : []
  );

  return (
    <header data-site-header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-xl">
      <div className="gutter mx-auto flex h-16 max-w-[1800px] items-center gap-3">
        <MobileNav genres={genres} />
        <Link href="/" className="press shrink-0 text-2xl font-semibold tracking-tight">
          <Wordmark />
        </Link>

        <DesktopNav />

        <HeaderSearch />
        <RandomButton />
        <span data-tour="language" className="contents">
          <LanguageToggle />
        </span>
        <MyListLink />
      </div>
    </header>
  );
}
