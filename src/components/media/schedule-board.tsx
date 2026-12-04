"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarPlus, Search } from "lucide-react";
import type { ScheduleDay } from "@/types/api";
import PosterImage from "@/components/media/poster-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/client";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";

/** Upstream spells weekdays in Indonesian; these are lookup keys, not labels. */
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const WEEK = 7;

export type ScheduleMeta = Record<string, { poster?: string | null; episode?: string | null }>;

/** "Today" for the server render: the site's audience lives in Indonesia. */
function jakartaNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
}

/**
 * Weekly release board.
 *
 * Seven tabs starting from today (in the visitor's own timezone once mounted),
 * each mapped to the upstream weekday group. Cards show the poster and latest
 * episode when the title is currently airing; a search box filters the open day.
 *
 * The backend publishes a weekday per title, not an air time, so cards do not
 * show clock times.
 */
export default function ScheduleBoard({ days, meta }: { days: ScheduleDay[]; meta: ScheduleMeta }) {
  const { t, locale } = useI18n();
  const s = t.pages.schedule;
  const mounted = useMounted();
  const [selected, setSelected] = useState<string>("0");
  const [query, setQuery] = useState("");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const byDay = useMemo(() => new Map(days.map((day) => [day.day.toLowerCase(), day])), [days]);

  const tabs = useMemo(() => {
    const start = mounted ? new Date() : jakartaNow();
    start.setHours(12, 0, 0, 0); // noon: immune to DST edges when stepping days

    const week = Array.from({ length: WEEK }, (_, offset) => {
      const date = new Date(start);
      date.setDate(start.getDate() + offset);
      const key = DAYS[date.getDay()]!;
      return {
        id: String(offset),
        date,
        offset,
        dayKey: key,
        short: new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date),
        long: new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(date),
      };
    });

    // Groups the weekday names do not cover (e.g. "Random") get their own tab.
    const known = new Set(DAYS.map((day) => day.toLowerCase()));
    const extra = days
      .filter((day) => !known.has(day.day.toLowerCase()))
      .map((day) => ({ id: `x:${day.day}`, date: null, offset: -1, dayKey: day.day, short: day.day, long: day.day }));

    return [...week, ...extra];
  }, [mounted, locale, days]);

  const active = tabs.find((tab) => tab.id === selected) ?? tabs[0]!;
  const group = byDay.get(active.dayKey.toLowerCase());

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = group?.anime_list ?? [];
    return needle ? list.filter((anime) => anime.anime_name.toLowerCase().includes(needle)) : list;
  }, [group, query]);

  // Keep the chosen tab in view on narrow screens.
  useEffect(() => {
    tabRefs.current[active.id]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active.id]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex((tab) => tab.id === active.id);
    const next = tabs[(index + step + tabs.length) % tabs.length]!;
    setSelected(next.id);
    tabRefs.current[next.id]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label={s.title}
        onKeyDown={onKeyDown}
        className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === active.id;
          const count = byDay.get(tab.dayKey.toLowerCase())?.anime_list.length ?? 0;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              id={`schedule-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls="schedule-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setSelected(tab.id)}
              className={cn(
                "press flex min-w-[4.25rem] shrink-0 snap-start flex-col items-center gap-0.5 rounded-2xl px-4 py-3 text-sm transition-colors sm:min-w-[5.25rem]",
                isActive
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-foreground/80 hover:bg-accent hover:text-foreground",
              )}
            >
              <span suppressHydrationWarning className={cn("text-sm", tab.offset === 0 && "first-letter:uppercase")}>
                {tab.offset === 0 ? s.today : tab.short}
              </span>
              {tab.date ? (
                <span suppressHydrationWarning className="text-2xl leading-none font-semibold tabular-nums">
                  {tab.date.getDate()}
                </span>
              ) : (
                <span className="text-2xl leading-none font-semibold tabular-nums">{count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          <span suppressHydrationWarning className="text-foreground font-semibold capitalize">
            {active.long}
          </span>
          {" · "}
          <span className="tabular-nums">
            {items.length} {s.titles}
          </span>
        </p>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={s.filter}
              aria-label={s.filter}
              className="pl-9"
            />
          </div>

          <Button asChild variant="outline" className="h-10 shrink-0 gap-2 rounded-xl px-4">
            <a href="/api/schedule.ics" title={s.subscribeHint} aria-describedby="schedule-subscribe-hint">
              <CalendarPlus className="size-4" aria-hidden />
              {s.subscribe}
            </a>
          </Button>
          <span id="schedule-subscribe-hint" className="sr-only">
            {s.subscribeHint}
          </span>
        </div>
      </div>

      <div
        key={`${active.id}-${query ? "q" : ""}`}
        role="tabpanel"
        id="schedule-panel"
        aria-labelledby={`schedule-tab-${active.id}`}
        className="animate-rise mt-4"
      >
        {items.length ? (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {items.map((anime) => {
              const info = meta[anime.slug];
              return (
                <li key={`${active.id}-${anime.slug}`}>
                  <Link
                    href={`/anime/${anime.slug}`}
                    className="press group bg-card ring-foreground/5 hover:ring-primary/60 flex h-full gap-4 rounded-2xl p-3 ring-1 transition"
                  >
                    <div className="bg-muted relative aspect-[2/3] w-[70px] shrink-0 overflow-hidden rounded-xl sm:w-[76px]">
                      <PosterImage src={info?.poster} alt="" sizes="76px" className="group-hover:scale-105" />
                    </div>
                    <div className="flex min-w-0 flex-col justify-center gap-1">
                      <p className="group-hover:text-primary line-clamp-2 text-base leading-snug font-semibold transition-colors">
                        {anime.anime_name}
                      </p>
                      {info?.episode ? (
                        <p className="text-primary text-sm font-medium">{info.episode}</p>
                      ) : null}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-muted-foreground bg-card rounded-2xl px-4 py-10 text-center text-sm">
            {query ? s.noMatch : s.noReleases}
          </p>
        )}
      </div>
    </div>
  );
}
