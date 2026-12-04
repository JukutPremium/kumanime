"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { EpisodeListItem } from "@/types/api";
import { getReadParts } from "@/lib/storage";
import { useStoredValue } from "@/hooks/use-storage";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const EMPTY = new Set<number>();

/** Sticky episode list beside the player: search by number, current one highlighted and scrolled into view. */
export default function EpisodePicker({
  slug,
  episodes,
  current,
}: {
  slug: string;
  episodes: EpisodeListItem[];
  current: number;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const readSeen = useMemo(() => () => getReadParts(`anime:${slug}`), [slug]);
  const [seen] = useStoredValue(readSeen, EMPTY);

  const filtered = useMemo(() => {
    const digits = query.replace(/\D/g, "");
    if (!query) return episodes;
    if (!digits) return [];
    return episodes.filter((episode) => String(episode.episode_number ?? "").includes(digits));
  }, [episodes, query]);

  // Bring the playing episode into view without scrolling the whole page.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && active) list.scrollTop = Math.max(0, active.offsetTop - list.offsetTop - 8);
  }, [current]);

  return (
    <div className="overflow-hidden rounded-xl border bg-card lg:sticky lg:top-24">
      <div className="border-b p-3">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Episode</h2>
          <span className="text-xs text-muted-foreground">
            {episodes.length} {t.ui.total}
          </span>
        </div>
        <label className="relative block">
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
            className="h-10 w-full rounded-xl border bg-background pr-3 pl-9 text-sm"
          />
        </label>
      </div>

      <div
        ref={listRef}
        className="relative grid max-h-[420px] scrollbar-thin gap-1 overflow-y-auto p-2 lg:max-h-[calc(100vh-14rem)]"
      >
        {filtered.map((episode) => {
          const number = episode.episode_number;
          const active = number === current;
          const done = number !== undefined && seen.has(number);
          return (
            <Link
              key={episode.slug}
              href={number !== undefined ? `/anime/${slug}/episodes/${number}` : `/anime/${slug}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center justify-between rounded-lg px-3 text-sm",
                active ? "bg-primary/15 font-semibold text-primary" : "hover:bg-accent"
              )}
            >
              <span>Episode {number ?? "-"}</span>
              <span className={cn("text-xs", !active && "text-muted-foreground")}>
                {active ? t.ui.playing : done ? t.ui.watched : ""}
              </span>
            </Link>
          );
        })}
        {!filtered.length ? (
          <p className="p-3 text-sm text-muted-foreground">{t.ui.episodeNotFound}</p>
        ) : null}
      </div>
    </div>
  );
}
