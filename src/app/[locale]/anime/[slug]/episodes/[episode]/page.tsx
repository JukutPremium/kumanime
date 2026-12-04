import Link from "next/link";
import { socialMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Download, List } from "lucide-react";
import { getAnime, getEpisode, getEpisodeMirror, getMuseFallback } from "@/services/anime";
import { dictionaryFor } from "@/lib/i18n/server";
import DownloadTable from "@/components/media/download-table";
import EpisodePlayer from "@/components/anime/episode-player";
import EpisodePicker from "@/components/anime/episode-picker";
import RecordView from "@/components/history/record-view";
import JsonLd from "@/components/seo/json-ld";
import { SaveButton } from "@/components/history/quick-save";
import Synopsis from "@/components/anime/synopsis";
import Comments from "@/components/anime/comments";
import { cn } from "@/lib/utils";
import { absoluteUrl, localeAlternates } from "@/lib/site";

export const revalidate = 600;

type Props = { params: Promise<{ slug: string; episode: string; locale: string }> };

function parseEpisode(value: string): number {
  const episode = Number.parseInt(value, 10);
  return Number.isInteger(episode) && episode >= 0 ? episode : NaN;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, episode, locale } = await params;
  const t = dictionaryFor(locale);
  const number = parseEpisode(episode);
  if (Number.isNaN(number)) return { robots: { index: false, follow: false } };

  const anime = await getAnime(slug);
  if (!anime) return { title: t.crumbs.anime, robots: { index: false, follow: false } };

  const title = `${anime.title} Episode ${number}`;
  const description = `Nonton ${anime.title} episode ${number} subtitle Indonesia, streaming dan download gratis.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/anime/${slug}/episodes/${number}`,
      languages: localeAlternates(`/anime/${slug}/episodes/${number}`),
    },
    ...socialMeta({ title, description, path: `/anime/${slug}/episodes/${number}`, type: "video.episode", image: anime.poster }),
  };
}

export default async function EpisodePage({ params }: Props) {
  const { slug, episode, locale } = await params;
  const t = dictionaryFor(locale);
  const number = parseEpisode(episode);
  if (Number.isNaN(number)) notFound();

  const [anime, data] = await Promise.all([getAnime(slug), getEpisode(slug, number)]);
  if (!anime || !data) notFound();

  const episodes = anime.episode_lists;
  const currentIndex = episodes.findIndex((item) => item.episode_number === number);
  const mirrors = data.mirrors ?? [];

  /*
   * Resolve a source server-side so the player is filled on first paint.
   *
   * Walks the list rather than taking mirrors[0]: several providers publish
   * `frame-ancestors` that exclude us, and they are frequently first, so
   * "first mirror" and "first mirror that can actually play" are not the same
   * thing. Capped so a bad episode cannot fan out into a dozen upstream calls.
   */
  // Official fallback, resolved in parallel with everything else.
  const muse = await getMuseFallback(anime.title ?? slug);

  // Pick a default server on the server, so the player opens already playing and
  // the matching button is highlighted. The upstream `stream_url` is NOT used
  // first: it often points at a host (desustream) that refuses to be embedded,
  // which is what produced the "Can't Open This Page" frame with nothing selected.
  // Highest quality first; the first mirror that resolves AND allows embedding wins.
  const ranked = [...mirrors].sort(
    (a, b) =>
      (Number.parseInt(b.quality ?? "", 10) || 0) - (Number.parseInt(a.quality ?? "", 10) || 0)
  );
  let initialSrc: string | null = null;
  let initialMirror: string | null = null;
  for (const candidate of ranked.slice(0, 6)) {
    const resolved = await getEpisodeMirror(candidate.content);
    if (resolved?.url && resolved.embeddable) {
      initialSrc = resolved.url;
      initialMirror = candidate.content;
      break;
    }
  }
  if (!initialSrc) initialSrc = data.stream_url ?? null;

  const previous = currentIndex >= 0 ? episodes[currentIndex + 1] : undefined;
  const next = currentIndex > 0 ? episodes[currentIndex - 1] : undefined;

  const button =
    "press bg-card ring-foreground/10 hover:bg-accent inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium ring-1";
  const disabled = "pointer-events-none opacity-40";

  const bookmark = {
    kind: "anime" as const,
    id: `anime:${slug}`,
    title: anime.title ?? slug,
    href: `/anime/${slug}`,
    poster: anime.poster,
  };
  const meta = [anime.rating ? `★ ${anime.rating}` : null, anime.type, anime.status].filter(
    Boolean
  );

  return (
    <div className="gutter mx-auto max-w-[1800px] pt-6 pb-6">
      <RecordView
        kind="anime"
        id={`anime:${slug}`}
        title={anime.title ?? slug}
        href={`/anime/${slug}/episodes/${number}`}
        poster={anime.poster}
        progress={`Episode ${number}`}
        part={number}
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
              name: anime.title ?? slug,
              item: absoluteUrl(`/anime/${slug}`),
            },
            {
              "@type": "ListItem",
              position: 3,
              name: `Episode ${number}`,
              item: absoluteUrl(`/anime/${slug}/episodes/${number}`),
            },
          ],
        }}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TVEpisode",
          name: data.episode,
          episodeNumber: number,
          url: absoluteUrl(`/anime/${slug}/episodes/${number}`),
          image: anime.poster,
          inLanguage: "id-ID",
          partOfSeries: {
            "@type": "TVSeries",
            name: anime.title,
            url: absoluteUrl(`/anime/${slug}`),
          },
        }}
      />

      <div className="grid items-start gap-x-6 gap-y-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <EpisodePlayer
            title={data.episode || "Pemutar"}
            initialSrc={initialSrc}
            initialMirror={initialMirror}
            mirrors={mirrors}
            muse={muse}
          />

          <div className="mt-3 grid grid-cols-3 gap-2 sm:flex">
            {previous?.episode_number !== undefined ? (
              <Link href={`/anime/${slug}/episodes/${previous.episode_number}`} className={button}>
                <ChevronLeft className="size-4" aria-hidden />
                {t.common.prev}
              </Link>
            ) : (
              <span className={cn(button, disabled)}>
                <ChevronLeft className="size-4" aria-hidden />
                {t.common.prev}
              </span>
            )}

            <Link href={`/anime/${slug}`} className={button}>
              <List className="size-4" aria-hidden />
              Semua episode
            </Link>

            {next?.episode_number !== undefined ? (
              <Link
                href={`/anime/${slug}/episodes/${next.episode_number}`}
                className={cn(
                  button,
                  "bg-primary font-bold text-primary-foreground hover:bg-primary hover:brightness-110"
                )}
              >
                {t.common.next}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            ) : (
              <span className={cn(button, disabled)}>
                {t.common.next}
                <ChevronRight className="size-4" aria-hidden />
              </span>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-start gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-primary">Episode {number}</p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                <Link href={`/anime/${slug}`} className="hover:text-primary">
                  {anime.title ?? slug}
                </Link>
              </h1>
            </div>
            <SaveButton entry={bookmark} />
          </div>

          <div className="mt-5 rounded-xl border bg-card p-5">
            {meta.length ? (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground/80">
                {meta.map((item, index) => (
                  <span key={String(item)} className="inline-flex items-center gap-x-3">
                    {index > 0 ? (
                      <span aria-hidden className="text-muted-foreground">
                        •
                      </span>
                    ) : null}
                    {item}
                  </span>
                ))}
              </p>
            ) : null}
            {anime.genres.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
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
            {anime.synopsis ? <Synopsis text={anime.synopsis} className="mt-4" /> : null}
          </div>

          <section className="mt-8">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Download className="size-5" aria-hidden />
              {t.ui.downloadEpisode} {number}
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <DownloadTable title={t.pages.episode.downloadMp4} groups={data.download_urls.mp4} />
              <DownloadTable title={t.pages.episode.downloadMkv} groups={data.download_urls.mkv} />
            </div>
          </section>

          <Comments threadId={`${slug}:${number}`} episode={number} />
        </div>

        <aside className="max-lg:order-first">
          <EpisodePicker slug={slug} episodes={episodes} current={number} />
        </aside>
      </div>
    </div>
  );
}
