import type { MetadataRoute } from "next";
import { getAnimeList, getGenres } from "@/services/anime";
import { getComicHome } from "@/services/comic";
import { SITE } from "@/lib/site";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n/dictionaries";

/*
 * One hour, not a day: if the build ran while the API was unreachable the
 * sitemap would contain only static routes, and this bounds how long that
 * degraded version is served.
 */
export const revalidate = 3600;

const url = (path: string) => `${SITE.url}${path}`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: url("/"), lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: url("/ongoing-anime/1"), lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: url("/completed-anime/1"), lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: url("/anime-list"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: url("/genres"), lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: url("/schedules"), lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: url("/comic"), lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: url("/comic/browse"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: url("/comic/genres"), lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];

  // A failure in any one source must not take the whole sitemap down.
  const [groups, genres, comics] = await Promise.all([
    getAnimeList().catch(() => []),
    getGenres().catch(() => []),
    getComicHome().catch(() => null),
  ]);

  const animeRoutes: MetadataRoute.Sitemap = groups
    .flatMap((group) => group.anime_list)
    .filter((anime) => Boolean(anime.slug))
    .map((anime) => ({
      url: url(`/anime/${anime.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  const genreRoutes: MetadataRoute.Sitemap = genres
    .filter((genre) => Boolean(genre.slug))
    .map((genre) => ({
      url: url(`/genres/${genre.slug}/page/1`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    }));

  const comicRoutes: MetadataRoute.Sitemap = [
    ...(comics?.latest_manga ?? []),
    ...(comics?.popular_manga ?? []),
    ...(comics?.trending_manga ?? []),
  ]
    .filter((comic) => Boolean(comic.slug))
    .map((comic) => ({
      url: url(`/comic/${comic.slug}`),
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.7,
    }));

  // De-duplicate: the same comic can appear in several home listings.
  const seen = new Set<string>();
  const base = [
    ...staticRoutes,
    ...animeRoutes,
    ...genreRoutes,
    ...comicRoutes,
  ].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });

  /*
   * Only the entry points are emitted per-locale.
   *
   * The catalogue itself is Indonesian, so listing ~2,000 detail pages three
   * times would triple the sitemap to advertise pages whose content is
   * identical apart from the chrome. The section pages are where a non-
   * Indonesian visitor actually lands, and `hreflang` on every page handles the
   * rest.
   */
  const translated = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE).flatMap((locale) =>
    staticRoutes.map((entry) => ({
      ...entry,
      url: entry.url.replace(SITE.url, `${SITE.url}/${locale}`),
      priority: (entry.priority ?? 0.5) * 0.8,
    })),
  );

  return [...base, ...translated];
}
