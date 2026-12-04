import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { metaDescription, socialMeta } from "@/lib/seo";
import { Download, Star } from "lucide-react";
import { getAnime } from "@/services/anime";
import { getNews } from "@/services/news";
import { getAnimeThemes } from "@/services/themes";
import PlaylistPlayer, { type MusicTrack } from "@/components/music/playlist-player";
import NewsList from "@/components/news/news-list";
import { getQuotesFor } from "@/services/quotes";
import PosterCard from "@/components/media/poster-card";
import PosterGrid from "@/components/media/poster-grid";
import Section from "@/components/media/section";
import JsonLd from "@/components/seo/json-ld";
import RecordView from "@/components/history/record-view";
import { SaveButton } from "@/components/history/quick-save";
import Synopsis from "@/components/anime/synopsis";
import WatchButton from "@/components/anime/watch-button";
import EpisodeGrid from "@/components/anime/episode-grid";
import RateElsewhere, { malSearchUrl } from "@/components/media/rate-elsewhere";
import { Button } from "@/components/ui/button";
import { absoluteUrl, localeAlternates } from "@/lib/site";
import { dictionaryFor } from "@/lib/i18n/server";

export const revalidate = 1800;

type Props = { params: Promise<{ slug: string; locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const t = dictionaryFor(locale);
  const anime = await getAnime(slug);

  // Metadata comes from the real payload, not from prettifying the slug,
  // that is the difference between a useful search result and a generic one.
  if (!anime) return { title: t.crumbs.anime, robots: { index: false, follow: false } };

  const description = metaDescription(
    anime.synopsis,
    `Nonton ${anime.title} subtitle Indonesia, lengkap semua episode, plus sinopsis dan link download.`
  );

  return {
    title: anime.title,
    description,
    alternates: { canonical: `/anime/${slug}`, languages: localeAlternates(`/anime/${slug}`) },
    ...socialMeta({ title: anime.title ?? slug, description, path: `/anime/${slug}`, type: "video.tv_show", image: anime.poster }),
  };
}

export default async function AnimeDetailPage({ params }: Props) {
  const { slug, locale } = await params;
  const t = dictionaryFor(locale);
  const anime = await getAnime(slug);

  // Real 404 status, not a client-side soft 404 served with 200.
  if (!anime) notFound();

  // Headlines about this specific title. An empty result is the correct answer far more often than a loose one.
  const [relatedNews, quotes, themeSet] = await Promise.all([
    anime.title ? getNews({ q: anime.title, limit: 5 }).catch(() => []) : Promise.resolve([]),
    anime.title ? getQuotesFor(anime.title) : Promise.resolve(null),
    anime.title ? getAnimeThemes(anime.title) : Promise.resolve(null),
  ]);

  const themeTracks: MusicTrack[] =
    themeSet?.themes.map((theme) => ({
      id: String(theme.id),
      title: theme.title ?? `${theme.type}${theme.sequence}`,
      subtitle: [`${theme.type}${theme.sequence}`, theme.artists.join(", ") || null]
        .filter(Boolean)
        .join(" · "),
      audioUrl: theme.audioUrl!,
      cover: themeSet.cover,
    })) ?? [];

  const firstEpisode = anime.episode_lists.at(-1);
  const latestEpisode = anime.episode_lists.at(0);

  const facts = [
    // Field names as the upstream labels them; only the ones with a natural
    // translation are swapped, the rest are proper nouns either way.
    ["Type", anime.type],
    ["Status", anime.status],
    [t.pages.animeDetail.episodes, anime.episode_count],
    ["Duration", anime.duration],
    ["Release", anime.release_date],
    ["Studio", anime.studio],
    ["Producer", anime.produser],
    ["Japanese", anime.japanese_title],
  ].filter(([, value]) => Boolean(value)) as [string, string][];
  const synopsis = anime.synopsis || null;

  const meta: React.ReactNode[] = [
    anime.rating ? (
      <span key="rating" className="inline-flex items-center gap-1 font-bold text-primary">
        <Star className="size-3.5 fill-current" aria-hidden />
        {anime.rating}
      </span>
    ) : null,
    anime.type ? <span key="type">{anime.type}</span> : null,
    anime.episode_count ? (
      <span key="eps">
        {anime.episode_count} {t.pages.animeDetail.episodeCount}
      </span>
    ) : null,
    anime.status ? <span key="status">{anime.status}</span> : null,
  ].filter(Boolean);

  const bookmark = {
    kind: "anime" as const,
    id: `anime:${slug}`,
    title: anime.title ?? slug,
    href: `/anime/${slug}`,
    poster: anime.poster,
  };

  return (
    <div className="gutter mx-auto max-w-[1800px] pb-6">
      <RecordView
        kind="anime"
        id={`anime:${slug}`}
        title={anime.title ?? slug}
        href={`/anime/${slug}`}
        poster={anime.poster}
        progress={latestEpisode?.episode ?? null}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: t.crumbs.home, item: absoluteUrl("/") },
            {
              "@type": "ListItem",
              position: 2,
              name: t.crumbs.anime,
              item: absoluteUrl("/anime-list"),
            },
            {
              "@type": "ListItem",
              position: 3,
              name: anime.title ?? slug,
              item: absoluteUrl(`/anime/${slug}`),
            },
          ],
        }}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TVSeries",
          name: anime.title,
          alternateName: anime.japanese_title,
          image: anime.poster,
          description: anime.synopsis,
          url: absoluteUrl(`/anime/${slug}`),
          inLanguage: "id-ID",
          numberOfEpisodes: Number.parseInt(anime.episode_count ?? "", 10) || undefined,
          genre: anime.genres.map((genre) => genre.name).filter(Boolean),
          productionCompany: anime.studio
            ? { "@type": "Organization", name: anime.studio }
            : undefined,
          aggregateRating: anime.rating
            ? {
                "@type": "AggregateRating",
                ratingValue: anime.rating,
                bestRating: "10",
                ratingCount: 1,
              }
            : undefined,
        }}
      />

      <section className="grid items-end gap-6 py-6 md:grid-cols-[240px_minmax(0,1fr)] md:gap-8 md:py-10">
        <div className="relative mx-auto aspect-[2/3] w-[min(72vw,300px)] overflow-hidden rounded-xl bg-card shadow-2xl ring-1 shadow-black/50 ring-foreground/10 md:mx-0 md:w-full">
          {anime.poster ? (
            <Image
              src={anime.poster}
              alt={anime.title ?? ""}
              fill
              sizes="(min-width: 768px) 240px, 72vw"
              priority
              unoptimized
              className="object-cover"
            />
          ) : null}
        </div>

        <div className="max-w-3xl min-w-0 max-md:text-center">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            {anime.title ?? slug}
          </h1>

          {meta.length ? (
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground/80 max-md:justify-center">
              {meta.map((node, index) => (
                <span key={index} className="inline-flex items-center gap-x-3">
                  {index > 0 ? (
                    <span aria-hidden className="text-muted-foreground">
                      •
                    </span>
                  ) : null}
                  {node}
                </span>
              ))}
            </p>
          ) : null}

          {anime.genres.length ? (
            <ul className="mt-4 flex flex-wrap gap-2 max-md:justify-center">
              {anime.genres.map((genre) => (
                <li key={genre.slug}>
                  <Link
                    href={`/genres/${genre.slug}`}
                    className="press inline-flex rounded-full bg-foreground/5 px-3 py-1 text-xs ring-1 ring-foreground/10 hover:text-primary hover:ring-primary"
                  >
                    {genre.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          {synopsis ? <Synopsis text={synopsis} className="mt-4 max-md:text-left" /> : null}

          <div className="mt-6 flex flex-wrap gap-3 max-md:justify-center">
            {firstEpisode?.episode_number !== undefined ? (
              <WatchButton
                seriesId={`anime:${slug}`}
                firstHref={`/anime/${slug}/episodes/${firstEpisode.episode_number}`}
                firstNumber={firstEpisode.episode_number}
              />
            ) : null}
            <SaveButton entry={bookmark} />
            {anime.batch?.slug ? (
              <Button asChild variant="outline" className="h-11 gap-2 px-5">
                <Link href={`/batch/${anime.batch.slug}`}>
                  <Download className="size-4" aria-hidden />
                  {t.pages.animeDetail.batchDownload}
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <Section title={t.ui.information}>
        <dl className="grid-hairline grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-sm font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 max-w-sm">
          <RateElsewhere
            label={t.pages.animeDetail.rateOn}
            targets={[
              {
                href: malSearchUrl(anime.title ?? slug),
                label: "MyAnimeList",
                note: t.pages.animeDetail.rateNote,
              },
            ]}
          />
        </div>
      </Section>

      {anime.episode_lists.length ? (
        <Section title={t.pages.animeDetail.episodes}>
          <EpisodeGrid slug={slug} episodes={anime.episode_lists} />
        </Section>
      ) : null}

      {themeTracks.length ? (
        <Section title={t.pages.music.themeSongs} eyebrow={`${themeTracks.length}`}>
          <PlaylistPlayer tracks={themeTracks} compact />
        </Section>
      ) : null}

      {relatedNews.length ? (
        <Section
          title={t.pages.animeDetail.relatedNews}
          eyebrow={`${relatedNews.length} ${t.pages.animeDetail.relatedNewsCount}`}
        >
          <NewsList items={relatedNews} />
        </Section>
      ) : null}

      {quotes?.length ? (
        <section className="mt-10">
          <p className="eyebrow mb-3">{t.pages.identify.quoteSource}</p>
          <ul className="grid-hairline sm:grid-cols-2">
            {quotes.map((quote, index) => (
              <li key={index} className="p-4">
                <p className="text-sm leading-relaxed">“{quote.content}”</p>
                <p className="mt-2 font-mono text-[0.65rem] text-muted-foreground uppercase">
                  {quote.character}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {anime.recommendations.length ? (
        <Section
          title={t.pages.animeDetail.recommendations}
          eyebrow={t.pages.animeDetail.recommendationsEyebrow}
        >
          <PosterGrid>
            {anime.recommendations.map((item) => (
              <PosterCard
                key={item.slug}
                href={`/anime/${item.slug}`}
                title={item.title ?? "Tanpa judul"}
                poster={item.poster}
              />
            ))}
          </PosterGrid>
        </Section>
      ) : null}
    </div>
  );
}
