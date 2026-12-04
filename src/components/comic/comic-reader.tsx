"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  List,
  Maximize2,
  Minimize2,
  MoveVertical,
} from "lucide-react";
import type { ComicChapter } from "@/types/api";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Mode = "strip" | "paged";
type Width = "fit" | "full" | "narrow";

/**
 * Lazy initialiser: `useState` initialisers do not run on the server, so this
 * is safe and avoids a post-mount state update.
 */
function readPref<T extends string>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return (localStorage.getItem(key) as T | null) ?? fallback;
  } catch {
    return fallback;
  }
}

// Capped on purpose: a manga page stretched across a desktop monitor is
// unreadable. "fit" (default) matches the ~800px column of dedicated readers.
const WIDTH_CLASS: Record<Width, string> = {
  narrow: "max-w-[672px]",
  fit: "max-w-[832px]",
  full: "max-w-[1132px]",
};

const WIDTHS: readonly Width[] = ["narrow", "fit", "full"];

// Versioned key: earlier builds let "full" mean unlimited width, and that stale
// value would otherwise keep the reader oversized for returning visitors.
const WIDTH_KEY = "natee.reader.width.v2";

/**
 * Full comic reader.
 *
 * Chapters here run to ~80 images, so only the first two are eager, the rest
 * lazy-load as you scroll. That is the difference between a page that opens
 * instantly and one that downloads 30 MB up front.
 */
export default function ComicReader({ slug, chapter }: { slug: string; chapter: ComicChapter }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(() => readPref("natee.reader.mode", "strip"));
  const [width, setWidth] = useState<Width>(() => {
    const stored = readPref<string>(WIDTH_KEY, "fit");
    return WIDTHS.includes(stored as Width) ? (stored as Width) : "fit";
  });
  const [page, setPage] = useState(0);
  const [progress, setProgress] = useState(0);
  // Phones: the HUD (headers + tab bar) hides while reading down, returns on scroll up.
  const [hudHidden, setHudHidden] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const total = chapter.images.length;

  const prevHref =
    chapter.prev?.chapter_number != null
      ? `/comic/${slug}/chapter/${chapter.prev.chapter_number}`
      : null;
  const nextHref =
    chapter.next?.chapter_number != null
      ? `/comic/${slug}/chapter/${chapter.next.chapter_number}`
      : null;

  // Preferences persist between chapters. Written on change rather than read
  // back in an effect, so there is no setState-during-mount cascade.
  const setModePersisted = (value: Mode) => {
    setMode(value);
    try {
      localStorage.setItem("natee.reader.mode", value);
    } catch {
      /* storage disabled, preference simply will not persist */
    }
  };

  const setWidthPersisted = (value: Width) => {
    setWidth(value);
    try {
      localStorage.setItem(WIDTH_KEY, value);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (mode !== "strip") return;

    const onScroll = () => {
      const scrolled = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(100, (scrolled / height) * 100) : 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mode]);

  useEffect(() => {
    let lastY = window.scrollY;
    const THRESHOLD = 8;
    const TOP_ZONE = 80;

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      const nearEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 160;
      if (y < TOP_ZONE || nearEnd) {
        setHudHidden(false);
      } else if (Math.abs(delta) > THRESHOLD) {
        setHudHidden(delta > 0);
      } else {
        return; // tiny jitter: keep lastY so slow scrolls still accumulate
      }
      lastY = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Site header and bottom nav live in the layout, so they react to a flag on <html>.
  useEffect(() => {
    const root = document.documentElement;
    if (hudHidden) root.dataset.readerHud = "hidden";
    else delete root.dataset.readerHud;
  }, [hudHidden]);

  useEffect(() => () => {
    delete document.documentElement.dataset.readerHud;
  }, []);

  const goNextPage = useCallback(() => setPage((value) => Math.min(total - 1, value + 1)), [total]);
  const goPrevPage = useCallback(() => setPage((value) => Math.max(0, value - 1)), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;

      if (mode === "paged") {
        if (event.key === "ArrowRight" || event.key === "d") goNextPage();
        if (event.key === "ArrowLeft" || event.key === "a") goPrevPage();
      }
      if (event.key === "j") window.scrollBy({ top: window.innerHeight * 0.85 });
      if (event.key === "k") window.scrollBy({ top: -window.innerHeight * 0.85 });
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, goNextPage, goPrevPage]);

  // The source can list the same chapter number twice (re-uploads, split parts).
  // Duplicates break React keys and give the picker two identical values, so
  // keep the first entry per number.
  const chapterOptions = useMemo(() => {
    const seen = new Set<number>();
    return chapter.chapters.filter((entry) => {
      if (entry.chapter_number == null || seen.has(entry.chapter_number)) return false;
      seen.add(entry.chapter_number);
      return true;
    });
  }, [chapter.chapters]);

  return (
    <div ref={containerRef}>
      {/* Reading progress: thin, unobtrusive, only in strip mode. */}
      {mode === "strip" ? (
        <div
          className="fixed top-0 left-0 z-50 h-0.5 bg-primary transition-[width] duration-150"
          style={{ width: `${progress}%` }}
          aria-hidden
        />
      ) : null}

      <header
        className={cn(
          "sticky top-16 z-30 border-b bg-background/95 backdrop-blur-xl transition-transform duration-250 motion-reduce:transition-none",
          // Slide up past the (also hidden) site header; desktop keeps it pinned.
          hudHidden && "max-lg:-translate-y-[calc(100%+4rem)]",
        )}
      >
        <div className="gutter mx-auto flex max-w-[1800px] flex-col gap-2 py-2 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <Link
              href={`/comic/${slug}`}
              className="block truncate text-sm font-semibold hover:text-primary"
            >
              {chapter.comic.title}
            </Link>
            <p className="truncate text-xs text-muted-foreground tabular-nums">
              {`Chapter ${chapter.chapter_number}`} · {total} halaman
            </p>
          </div>

          <div className="flex w-full items-center gap-1.5 sm:w-auto sm:justify-end">
            <Button
              variant="ghost"
              size="icon"
              className="size-10 shrink-0 rounded-xl bg-card"
              aria-label={mode === "strip" ? "Mode halaman" : "Mode gulir"}
              onClick={() => setModePersisted(mode === "strip" ? "paged" : "strip")}
            >
              {mode === "strip" ? (
                <Columns2 className="size-4" aria-hidden />
              ) : (
                <MoveVertical className="size-4" aria-hidden />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="size-10 shrink-0 rounded-xl bg-card"
              aria-label="Ubah lebar baca"
              onClick={() =>
                setWidthPersisted(width === "narrow" ? "fit" : width === "fit" ? "full" : "narrow")
              }
            >
              {width === "full" ? (
                <Minimize2 className="size-4" aria-hidden />
              ) : (
                <Maximize2 className="size-4" aria-hidden />
              )}
            </Button>

            <Select
              value={String(chapter.chapter_number ?? "")}
              onValueChange={(value) => router.push(`/comic/${slug}/chapter/${value}`)}
            >
              <SelectTrigger className="h-10 min-w-0 flex-1 sm:w-40 sm:flex-none" aria-label="Pilih chapter">
                <SelectValue placeholder="Chapter" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {chapterOptions.map((entry) => (
                  <SelectItem key={entry.chapter_number} value={String(entry.chapter_number)}>
                    {entry.title ?? `Chapter ${entry.chapter_number}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button asChild variant="ghost" size="icon" className="size-10 shrink-0 rounded-xl bg-card">
              <Link href={`/comic/${slug}`} aria-label="Daftar chapter">
                <List className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className={cn("mx-auto px-0 sm:px-4", WIDTH_CLASS[width])}>
        {mode === "strip" ? (
          <div className="flex flex-col" onClick={() => setHudHidden((value) => !value)}>
            {chapter.images.map((src, index) => (
              <Image
                key={`${index}-${src}`}
                src={src}
                alt={`Halaman ${index + 1}`}
                width={800}
                height={1200}
                sizes="(min-width: 1024px) 800px, 100vw"
                priority={index < 2}
                loading={index < 2 ? "eager" : "lazy"}
                className="h-auto w-full"
                unoptimized
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-4">
            <Image
              key={chapter.images[page]}
              src={chapter.images[page]!}
              alt={`Halaman ${page + 1}`}
              width={800}
              height={1200}
              sizes="(min-width: 1024px) 800px, 100vw"
              priority
              className="h-auto w-full"
              unoptimized
            />
            <div className="mt-4 flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={goPrevPage} disabled={page === 0}>
                <ChevronLeft className="size-4" aria-hidden />
              </Button>
              <span className="font-mono text-xs tabular-nums">
                {page + 1} / {total}
              </span>
              <Button variant="outline" size="sm" onClick={goNextPage} disabled={page >= total - 1}>
                <ChevronRight className="size-4" aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>

      <nav className={cn("mx-auto flex items-center justify-between gap-2 px-4 pt-8 pb-28", WIDTH_CLASS[width])}>
        {prevHref ? (
          <Button asChild variant="outline" className="gap-1">
            <Link href={prevHref}>
              <ChevronLeft className="size-4" aria-hidden />
              {chapter.prev?.title ?? "Sebelumnya"}
            </Link>
          </Button>
        ) : (
          <span />
        )}

        {nextHref ? (
          <Button asChild className="gap-1">
            <Link href={nextHref}>
              {chapter.next?.title ?? "Berikutnya"}
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </Button>
        ) : (
          <span className="font-mono text-xs text-muted-foreground uppercase">Chapter terbaru</span>
        )}
      </nav>

      {/*
        Floating chapter switcher at the bottom centre. It slides away together
        with the HUD while reading down and returns on scroll up (or near the end
        of the chapter). The wrapper ignores pointer events so only the pill is
        clickable and the comic underneath stays tappable.
      */}
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] z-30 flex justify-center transition-[transform,opacity] duration-250 lg:bottom-6 motion-reduce:transition-none",
          hudHidden && "translate-y-[calc(100%+1.5rem)] opacity-0",
        )}
        inert={hudHidden}
      >
        <div className={cn("flex items-center gap-1 rounded-full border bg-background/90 p-1 shadow-lg backdrop-blur-xl", hudHidden ? "pointer-events-none" : "pointer-events-auto")}>
          {prevHref ? (
            <Button asChild variant="ghost" className="h-10 gap-1 rounded-full pr-4 pl-3 text-sm font-semibold">
              <Link href={prevHref} aria-label="Chapter sebelumnya">
                <ChevronLeft className="size-4" aria-hidden />
                Prev
              </Link>
            </Button>
          ) : (
            <Button variant="ghost" disabled className="h-10 gap-1 rounded-full pr-4 pl-3 text-sm font-semibold">
              <ChevronLeft className="size-4" aria-hidden />
              Prev
            </Button>
          )}

          {nextHref ? (
            <Button asChild className="h-10 gap-1 rounded-full pr-3 pl-4 text-sm font-semibold">
              <Link href={nextHref} aria-label="Chapter berikutnya">
                Next
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            </Button>
          ) : (
            <Button disabled className="h-10 gap-1 rounded-full pr-3 pl-4 text-sm font-semibold">
              Next
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
