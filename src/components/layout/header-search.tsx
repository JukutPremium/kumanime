"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { skipImageOptimizer } from "@/lib/image";
import { stripLocale } from "@/components/layout/nav-active";
import { useI18n } from "@/lib/i18n/client";
import type { SearchHit } from "@/types/api";

/**
 * Inline search box with live suggestions.
 *
 * Talks to the same-origin `/api/search` proxy (the backend URL is server-only)
 * after a 300ms debounce. Enter or "see all results" goes to the full results
 * page, which also works with no JavaScript for the suggestion list.
 */
export default function HeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useI18n();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);

  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  // The query `hits` answers. Comparing it with the live query *is* the loading state.
  const [answered, setAnswered] = useState("");
  const [open, setOpen] = useState(false);

  const trimmed = query.trim();
  const comic = stripLocale(pathname).startsWith("/comic");

  useEffect(() => {
    if (trimmed.length < 2) return;
    const id = ++requestId.current;

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: AbortSignal.timeout(6_000),
        });
        const payload = (await response.json()) as { data?: { hits: SearchHit[] } };
        if (id !== requestId.current) return;
        const all = payload.data?.hits ?? [];
        const wanted = all.filter((hit) => (comic ? hit.kind === "comic" : hit.kind === "anime"));
        setHits((wanted.length ? wanted : all).slice(0, 6));
      } catch {
        if (id !== requestId.current) return;
        setHits([]);
      }
      setAnswered(trimmed);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [trimmed, comic]);

  // Close when clicking elsewhere; Ctrl/Cmd+K focuses the box.
  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (!formRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const ready = trimmed.length >= 2;
  const loading = ready && answered !== trimmed;
  const visible = ready && answered === trimmed ? hits : [];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const kindLabel: Record<SearchHit["kind"], string> = {
    anime: t.crumbs.anime,
    comic: t.crumbs.comic,
    movie: t.crumbs.movie,
    tv_series: t.crumbs.movie,
    radio: t.crumbs.radio,
  };

  return (
    <form
      ref={formRef}
      role="search"
      autoComplete="off"
      onSubmit={submit}
      data-tour="search"
      className="relative ml-auto w-full max-w-xs min-w-0 sm:max-w-sm"
    >
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground">
        <Search className="size-4" aria-hidden />
      </span>
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={comic ? t.ui.searchComic : t.ui.searchAnime}
        aria-label={t.nav.search}
        className="h-10 w-full rounded-full border bg-card pr-9 pl-10 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none"
      />
      {loading ? (
        <Loader2
          className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
          aria-hidden
        />
      ) : null}

      {open && ready && !loading ? (
        <div className="fixed inset-x-2 top-[calc(4.25rem+env(safe-area-inset-top,0px))] z-50 max-h-[70vh] overflow-y-auto rounded-xl border bg-popover sm:absolute sm:inset-x-0 sm:top-12 sm:max-h-[28rem]">
          {visible.length ? (
            <>
              {visible.map((hit) => (
                <Link
                  key={`${hit.kind}-${hit.href}`}
                  href={hit.href}
                  onClick={() => {
                    setOpen(false);
                    setQuery("");
                  }}
                  className="flex items-center gap-3 p-2 hover:bg-accent"
                >
                  <span className="relative h-12 w-9 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {hit.poster ? (
                      <Image
                        src={hit.poster}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
                        unoptimized={skipImageOptimizer(hit.poster)}
                      />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-1 block text-sm font-medium">{hit.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {[kindLabel[hit.kind], hit.meta].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </Link>
              ))}
              <button
                type="submit"
                className="w-full p-3 text-left text-sm text-primary hover:bg-accent"
              >
                {t.ui.allResults}
              </button>
            </>
          ) : (
            <p className="p-3 text-sm text-muted-foreground">{t.ui.noResults}</p>
          )}
        </div>
      ) : null}
    </form>
  );
}
