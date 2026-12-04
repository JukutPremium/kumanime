import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { metaDescription, socialMeta } from "@/lib/seo";
import { Star } from "lucide-react";
import { getComic } from "@/services/comic";
import { dictionaryFor } from "@/lib/i18n/server";
import PosterCard from "@/components/media/poster-card";
import PosterGrid from "@/components/media/poster-grid";
import PosterImage from "@/components/media/poster-image";
import Section from "@/components/media/section";
import JsonLd from "@/components/seo/json-ld";
import RecordView from "@/components/history/record-view";
import { SaveButton } from "@/components/history/quick-save";
import Synopsis from "@/components/anime/synopsis";
import ReadButton from "@/components/comic/read-button";
import ChapterList from "@/components/comic/chapter-list";
import { Button } from "@/components/ui/button";
import { absoluteUrl, localeAlternates } from "@/lib/site";

export const revalidate = 1800;

type Props = { params: Promise<{ slug: string; locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const t = dictionaryFor(locale);
  const comic = await getComic(slug);
  if (!comic) return { title: t.crumbs.comic, robots: { index: false, follow: false } };

  const description = metaDescription(
    comic.synopsis,
    `Baca ${comic.title} bahasa Indonesia, update chapter terbaru dan gambar berkualitas.`
  );

  return {
    title: comic.title ?? slug,
    description,
    alternates: { canonical: `/comic/${slug}`, languages: localeAlternates(`/comic/${slug}`) },
    ...socialMeta({ title: comic.title ?? slug, description, path: `/comic/${slug}`, type: "book", image: comic.poster }),
  };
}

export default async function ComicDetailPage({ params }: Props) {
  const { slug, locale } = await params;
  const t = dictionaryFor(locale);
  const comic = await getComic(slug);
  if (!comic) notFound();

  const firstChapter = comic.chapters.at(-1) ?? comic.first_chapter;
  const latestChapter = comic.chapters.at(0);

  const facts = [
    ["Tipe", comic.type],
    ["Status", comic.status],
    ["Penulis", comic.author],
    ["Artis", comic.artist],
    ["Tahun", comic.release_year?.toString()],
    ["Dibaca", comic.views_count?.toLocaleString("id-ID")],
    ["Peringkat", comic.rank ? `#${comic.rank}` : null],
    ["Chapter", comic.chapters.length ? String(comic.chapters.length) : null],
  ].filter(([, value]) => Boolean(value)) as [string, string][];

  const meta: React.ReactNode[] = [
    comic.rating ? (
      <span key="rating" className="inline-flex items-center gap-1 font-bold text-primary">
        <Star className="size-3.5 fill-current" aria-hidden />
        {comic.rating.toFixed(1)}
      </span>
    ) : null,
    comic.release_year ? <span key="year">{comic.release_year}</span> : null,
    comic.type ? <span key="type">{comic.type}</span> : null,
    comic.chapters.length ? (
      <span key="ch">
        {comic.chapters.length} {t.pages.comic.chapters.toLowerCase()}
      </span>
    ) : null,
    comic.status ? <span key="status">{comic.status}</span> : null,
  ].filter(Boolean);

  const bookmark = {
    kind: "comic" as const,
    id: `comic:${slug}`,
    title: comic.title ?? slug,
    href: `/comic/${slug}`,
    poster: comic.poster,
  };

  return (
    <div className="gutter mx-auto max-w-[1800px] pb-6">
      <RecordView
        kind="comic"
        id={`comic:${slug}`}
        title={comic.title ?? slug}
        href={`/comic/${slug}`}
        poster={comic.poster}
        progress={latestChapter?.title ?? null}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: t.crumbs.home, item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: t.crumbs.comic, item: absoluteUrl("/comic") },
            {
              "@type": "ListItem",
              position: 3,
              name: comic.title ?? slug,
              item: absoluteUrl(`/comic/${slug}`),
            },
          ],
        }}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Book",
          name: comic.title,
          image: comic.poster,
          description: comic.synopsis,
          url: absoluteUrl(`/comic/${slug}`),
          inLanguage: "id-ID",
          bookFormat: "https://schema.org/GraphicNovel",
          author: comic.author ? { "@type": "Person", name: comic.author } : undefined,
          genre: comic.genres.map((genre) => genre.name),
          numberOfPages: undefined,
          aggregateRating: comic.rating
            ? {
                "@type": "AggregateRating",
                ratingValue: comic.rating,
                bestRating: "10",
                ratingCount: comic.total_raters ?? 1,
              }
            : undefined,
        }}
      />

      <section className="grid items-end gap-6 py-6 md:grid-cols-[240px_minmax(0,1fr)] md:gap-8 md:py-10">
        <div className="relative mx-auto aspect-[2/3] w-[min(72vw,300px)] overflow-hidden rounded-xl bg-card shadow-2xl ring-1 shadow-black/50 ring-foreground/10 md:mx-0 md:w-full">
          <PosterImage
            src={comic.poster}
            alt={comic.title ?? ""}
            sizes="(min-width: 768px) 240px, 72vw"
            priority
            className="object-cover"
          />
        </div>

        <div className="max-w-3xl min-w-0 max-md:text-center">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            {comic.title ?? slug}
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

          {comic.genres.length ? (
            <ul className="mt-4 flex flex-wrap gap-2 max-md:justify-center">
              {comic.genres.map((genre) => (
                <li key={genre.slug}>
                  <Link
                    href={`/comic/browse?genre=${genre.slug}`}
                    className="press inline-flex rounded-full bg-foreground/5 px-3 py-1 text-xs ring-1 ring-foreground/10 hover:text-primary hover:ring-primary"
                  >
                    {genre.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          {comic.synopsis ? (
            <Synopsis text={comic.synopsis} className="mt-4 max-md:text-left" />
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3 max-md:justify-center">
            {firstChapter?.chapter_number !== null && firstChapter?.chapter_number !== undefined ? (
              <ReadButton
                seriesId={`comic:${slug}`}
                firstHref={`/comic/${slug}/chapter/${firstChapter.chapter_number}`}
                firstNumber={firstChapter.chapter_number}
              />
            ) : null}
            <SaveButton entry={bookmark} />
            {latestChapter?.chapter_number !== null &&
            latestChapter?.chapter_number !== undefined ? (
              <Button asChild variant="outline" className="h-11 px-5">
                <Link href={`/comic/${slug}/chapter/${latestChapter.chapter_number}`}>
                  Chapter terbaru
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
      </Section>

      {comic.chapters.length ? (
        <Section title={t.pages.comic.chapters} eyebrow={`${comic.chapters.length}`}>
          <ChapterList slug={slug} chapters={comic.chapters} />
        </Section>
      ) : null}

      {comic.related.length ? (
        <Section title={t.pages.comic.similar} eyebrow={t.pages.comic.similarEyebrow}>
          <PosterGrid>
            {comic.related.map((item) => (
              <PosterCard
                key={item.slug}
                href={`/comic/${item.slug}`}
                title={item.title ?? "Tanpa judul"}
                poster={item.poster}
                badge={item.type}
              />
            ))}
          </PosterGrid>
        </Section>
      ) : null}
    </div>
  );
}
