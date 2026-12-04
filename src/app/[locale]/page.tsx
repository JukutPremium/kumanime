import Link from "next/link";
import { socialMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getAnime, getAnimeHome } from "@/services/anime";
import { getComicHome } from "@/services/comic";
import PosterCard from "@/components/media/poster-card";
import Rail from "@/components/media/rail";
import Hero, { type HeroSlide } from "@/components/media/hero";
import { entryFromHref } from "@/lib/save-entry";
import ContinueRail from "@/components/history/continue-rail";
import JsonLd from "@/components/seo/json-ld";
import { getDictionary } from "@/lib/i18n/server";
import { SITE, localeAlternates } from "@/lib/site";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await getDictionary(params);

  const title = `${SITE.name} | ${SITE.tagline}`;
  return {
    title: { absolute: title },
    description: SITE.description,
    alternates: { canonical: "/", languages: localeAlternates("/") },
    ...socialMeta({ title, description: SITE.description, path: "/" }),
  };
}

/** Poster width inside a rail. Fixed so every row scrolls in even steps. */
const CARD = "mr-4 w-36 shrink-0 snap-start sm:w-40 lg:w-44";
const RAIL_SIZES = "(min-width: 1024px) 176px, (min-width: 640px) 160px, 144px";

export default async function HomePage({ params }: Props) {
  const { t } = await getDictionary(params);

  // Two independent domains, one render pass. A failure in either degrades
  // that row only, the services already return empty on error.
  const [anime, comic] = await Promise.all([getAnimeHome(), getComicHome()]);

  const heroAnime = anime.ongoing_anime.slice(0, 4);
  // The home feed has no rating or synopsis for ongoing anime, so the hero reads
  // them from each title's detail page (cached 30 min). A failure only drops
  // that slide's rating/synopsis.
  const heroDetails = await Promise.all(
    heroAnime.map((item) => (item.slug ? getAnime(item.slug).catch(() => null) : Promise.resolve(null))),
  );

  // The hero mixes both domains so the front page shows what the site is for.
  const heroSlides: HeroSlide[] = [
    ...heroAnime.map((item, i) => ({
      href: `/anime/${item.slug}`,
      title: item.title ?? t.common.untitled,
      poster: item.poster ?? null,
      kind: t.nav.anime,
      action: "watch" as const,
      meta: [item.current_episode, item.release_day].filter(Boolean).join(" · ") || null,
      rating: heroDetails[i]?.rating?.trim() || null,
      synopsis: heroDetails[i]?.synopsis?.slice(0, 280) ?? null,
      bookmark: entryFromHref(`/anime/${item.slug}`, item.title ?? t.common.untitled, item.poster),
    })),
    ...comic.latest_manga.slice(0, 2).map((item) => ({
      href: `/comic/${item.slug}`,
      title: item.title ?? t.common.untitled,
      poster: item.poster ?? null,
      kind: t.nav.comic,
      action: "read" as const,
      meta: [item.type, item.latest_chapter?.title].filter(Boolean).join(" · ") || null,
      rating: item.rating ? item.rating.toFixed(1) : null,
      synopsis: item.synopsis ?? null,
      bookmark: entryFromHref(`/comic/${item.slug}`, item.title ?? t.common.untitled, item.poster),
    })),
  ];

  return (
    <div className="pb-4">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE.name,
          url: absoluteUrl("/"),
          inLanguage: SITE.lang,
          potentialAction: {
            "@type": "SearchAction",
            target: `${absoluteUrl("/search")}?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />

      <Hero slides={heroSlides} />

      <div className="gutter mx-auto max-w-[1800px]">
        <ContinueRail />

        <Shelf
          seeAll={t.common.seeAll}
          title={t.pages.home.ongoing}
          eyebrow={t.pages.home.ongoingEyebrow}
          href="/ongoing-anime/1"
        >
          {anime.ongoing_anime.slice(0, 18).map((item, index) => (
            <div key={item.slug} className={CARD}>
              <PosterCard
                href={`/anime/${item.slug}`}
                title={item.title ?? t.common.untitled}
                poster={item.poster}
                badge={item.current_episode}
                accent="ongoing"
                meta={item.release_day}
                sizes={RAIL_SIZES}
                priority={index < 6}
              />
            </div>
          ))}
        </Shelf>

        <Shelf
          seeAll={t.common.seeAll}
          title={t.pages.home.completed}
          eyebrow={t.pages.home.completedEyebrow}
          href="/completed-anime/1"
        >
          {anime.complete_anime.slice(0, 18).map((item) => (
            <div key={item.slug} className={CARD}>
              <PosterCard
                href={`/anime/${item.slug}`}
                title={item.title ?? t.common.untitled}
                poster={item.poster}
                badge={item.episode_count ? `${item.episode_count} eps` : null}
                accent="completed"
                rating={item.rating}
                sizes={RAIL_SIZES}
              />
            </div>
          ))}
        </Shelf>

        {comic.latest_manga.length ? (
          <Shelf
            seeAll={t.common.seeAll}
            title={t.pages.home.comicLatest}
            eyebrow={t.pages.home.comicLatestEyebrow}
            href="/comic/browse?sort=latest"
          >
            {comic.latest_manga.slice(0, 18).map((item) => (
              <div key={`${item.slug}-latest`} className={CARD}>
                <PosterCard
                  href={`/comic/${item.slug}`}
                  title={item.title ?? t.common.untitled}
                  poster={item.poster}
                  badge={item.type}
                  meta={item.latest_chapter?.title}
                  rating={item.rating ? item.rating.toFixed(1) : null}
                  sizes={RAIL_SIZES}
                />
              </div>
            ))}
          </Shelf>
        ) : null}

        {comic.popular_manga.length ? (
          <Shelf
            seeAll={t.common.seeAll}
            title={t.pages.home.comicPopular}
            eyebrow={t.pages.home.comicPopularEyebrow}
            href="/comic/browse?sort=popular"
          >
            {comic.popular_manga.slice(0, 18).map((item) => (
              <div key={`${item.slug}-popular`} className={CARD}>
                <PosterCard
                  href={`/comic/${item.slug}`}
                  title={item.title ?? t.common.untitled}
                  poster={item.poster}
                  badge={item.type}
                  meta={item.latest_chapter?.title}
                  rating={item.rating ? item.rating.toFixed(1) : null}
                  sizes={RAIL_SIZES}
                />
              </div>
            ))}
          </Shelf>
        ) : null}

        {comic.latest_novels.length ? (
          <Shelf
            seeAll={t.common.seeAll}
            title={t.pages.comic.novels}
            eyebrow={t.pages.comic.novelsEyebrow}
            href="/comic/novels"
          >
            {comic.latest_novels.slice(0, 18).map((item) => (
              <div key={`${item.slug}-novel`} className={CARD}>
                <PosterCard
                  href={`/comic/${item.slug}`}
                  title={item.title ?? t.common.untitled}
                  poster={item.poster}
                  badge="Novel"
                  meta={item.latest_chapter?.title}
                  rating={item.rating ? item.rating.toFixed(1) : null}
                  sizes={RAIL_SIZES}
                />
              </div>
            ))}
          </Shelf>
        ) : null}
      </div>
    </div>
  );
}

/** Section heading + horizontal rail, the repeating unit of this page. */
function Shelf({
  title,
  eyebrow,
  href,
  seeAll,
  children,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  seeAll: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2 className="shelf-title">{title}</h2>
        </div>
        {href ? (
          <Link href={href} className="text-primary press shrink-0 pb-0.5 text-sm hover:underline">
            {seeAll}
          </Link>
        ) : null}
      </div>
      <Rail>{children}</Rail>
    </section>
  );
}
