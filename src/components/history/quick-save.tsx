"use client";

import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { isBookmarked, toggleBookmark } from "@/lib/storage";
import type { SaveEntry } from "@/lib/save-entry";
import { useStoredValue } from "@/hooks/use-storage";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

function useSave(entry: SaveEntry) {
  const { t } = useI18n();
  const [saved, mounted] = useStoredValue<boolean>(() => isBookmarked(entry.id), false);
  const on = mounted && saved;

  const toggle = () => {
    const next = toggleBookmark(entry);
    toast(next ? t.ui.added : t.ui.removed);
  };

  return { on, toggle, t };
}

/** Round bookmark chip pinned to the top-right corner of a poster. */
export function QuickSave({ entry, className }: { entry: SaveEntry; className?: string }) {
  const { on, toggle, t } = useSave(entry);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={t.ui.saveToList}
      title={on ? t.ui.saved : t.ui.save}
      className={cn(
        "press absolute top-2 right-2 z-10 grid size-9 place-items-center rounded-lg bg-black/60 backdrop-blur-sm hover:scale-110 pointer-coarse:size-10",
        on ? "text-primary" : "text-white",
        className
      )}
    >
      <Bookmark className="size-4" fill={on ? "currentColor" : "none"} aria-hidden />
    </button>
  );
}

/** Labelled version for hero slides and detail pages. */
export function SaveButton({ entry, className }: { entry: SaveEntry; className?: string }) {
  const { on, toggle, t } = useSave(entry);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      data-tour="bookmark-action"
      className={cn(
        "press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-card px-5 text-sm font-medium ring-1 ring-foreground/10 hover:bg-accent",
        on && "text-primary",
        className
      )}
    >
      <Bookmark className="size-4" fill={on ? "currentColor" : "none"} aria-hidden />
      {on ? t.ui.saved : t.ui.save}
    </button>
  );
}
