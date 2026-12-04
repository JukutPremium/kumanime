"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { EpisodeListItem } from "@/types/api";
import { getReadParts } from "@/lib/storage";
import { useStoredValue } from "@/hooks/use-storage";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const EMPTY = new Set<number>();

/**
 * Episode list for the detail page: search by number, flip the order, and see
 * which episodes were already watched. Cells are links, so the whole list is
 * crawlable even though filtering is client-side.
 */
export default function EpisodeGrid({
  slug,
  episodes,
}: {
  slug: string;
  episodes: EpisodeListItem[];
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [oldestFirst, setOldestFirst] = useState(false);
  const readSeen = useCallback(() => getReadParts(`anime:${slug}`), [slug]);
  const [seen] = useStoredValue(readSeen, EMPTY);

  const shown = useMemo(() => {
    const digits = query.replace(/\D/g, "");
    const list =
      query && !digits
        ? []
        : episodes.filter((e) => !digits || String(e.episode_number ?? "").includes(digits));
    // The upstream list is newest-first.
    return oldestFirst ? [...list].reverse() : list;
  }, [episodes, query, oldestFirst]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative max-w-xs min-w-[180px] flex-1">
          <span className="sr-only">{t.ui.searchEpisode}</span>
          <Search
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            inputMode="numeric"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.ui.searchEpisode}
            className="h-10 w-full rounded-xl border bg-card pr-3 pl-9 text-sm"
          />
        </label>
        <button
          type="button"
          onClick={() => setOldestFirst((value) => !value)}
          className="press h-10 rounded-xl border bg-card px-3 text-sm hover:bg-accent"
        >
          {oldestFirst ? t.ui.oldestFirst : t.ui.newestFirst}
        </button>
        <span className="ml-auto text-sm text-muted-foreground">
          {episodes.length} {t.pages.animeDetail.episodeCount}
        </span>
      </div>

      <ul className="grid overflow-hidden rounded-xl border bg-card sm:grid-cols-2 lg:grid-cols-4 [&>li]:border-r [&>li]:border-b">
        {shown.map((episode) => {
          const number = episode.episode_number;
          const done = number !== undefined && seen.has(number);
          return (
            <li key={episode.slug} className="min-w-0">
              <Link
                href={number !== undefined ? `/anime/${slug}/episodes/${number}` : `/anime/${slug}`}
                className="flex h-[60px] items-center gap-4 px-4 transition-colors hover:bg-accent"
              >
                <span className="font-mono text-sm text-muted-foreground">
                  {number !== undefined ? String(number).padStart(2, "0") : "-"}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">{episode.episode}</span>
                {done ? (
                  <span className={cn("text-xs text-muted-foreground")}>{t.ui.watched}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
        {!shown.length ? (
          <li className="col-span-full p-6 text-sm text-muted-foreground">
            {t.ui.episodeNotFound}
          </li>
        ) : null}
      </ul>
    </div>
  );
}
