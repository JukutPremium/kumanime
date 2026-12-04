"use client";

import Link from "next/link";
import { History, X } from "lucide-react";
import { clearHistory, getHistory, type HistoryEntry } from "@/lib/storage";
import { useStoredValue } from "@/hooks/use-storage";
import { Button } from "@/components/ui/button";
import EntryThumb from "@/components/history/entry-thumb";
import { useI18n } from "@/lib/i18n/client";

/** Combined "continue watching / continue reading" rail across every domain. */
export default function ContinueRail() {
  const { t } = useI18n();
  const [stored, mounted] = useStoredValue<HistoryEntry[]>(getHistory, []);
  // Filtered here, not in the snapshot reader: a new array per snapshot would loop.
  const history = stored.filter((entry) => entry.kind === "anime" || entry.kind === "comic");

  const kindLabel: Record<HistoryEntry["kind"], string> = {
    anime: t.crumbs.anime,
    comic: t.crumbs.comic,
    movie: t.crumbs.movie,
    tv: t.crumbs.tv,
    radio: t.crumbs.radio,
  };

  if (!mounted || history.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t.pages.bookmark.history}</p>
          <h2 className="shelf-title flex items-center gap-2">
            <History className="size-5" aria-hidden />
            {t.pages.bookmark.continue}
          </h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearHistory}
          className="text-muted-foreground shrink-0 text-xs"
        >
          <X className="size-3" aria-hidden />
          {t.common.clear}
        </Button>
      </div>

      <ul className="scrollbar-thin -mx-[var(--gut)] flex gap-4 overflow-x-auto px-[var(--gut)] pb-2">
        {history.slice(0, 18).map((entry) => (
          <li key={entry.id} className="w-36 shrink-0 sm:w-40">
            <Link href={entry.href} className="group block">
              <div className="bg-card ring-foreground/5 group-hover:ring-primary/70 relative aspect-[2/3] overflow-hidden rounded-xl ring-1 transition">
                <EntryThumb kind={entry.kind} poster={entry.poster} title={entry.title} />
                <span className="absolute top-2 left-2 rounded-lg bg-black/70 px-2 py-0.5 text-[0.7rem] font-semibold text-white">
                  {kindLabel[entry.kind]}
                </span>
              </div>
              <div className="pt-2">
                <p className="group-hover:text-primary line-clamp-2 text-sm leading-5 font-medium">
                  {entry.title}
                </p>
                {entry.progress ? (
                  <p className="text-muted-foreground mt-0.5 text-xs">{entry.progress}</p>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
