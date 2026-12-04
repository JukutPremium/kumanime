"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Play, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/client";
import { SaveButton } from "@/components/history/quick-save";
import type { SaveEntry } from "@/lib/save-entry";

export type HeroSlide = {
  href: string;
  title: string;
  poster?: string | null;
  kind: string;
  /** "read" for comics, anything else watches. Picks the button label. */
  action?: "watch" | "read";
  meta?: string | null;
  /** Score out of 10, already formatted. Hidden when absent. */
  rating?: string | null;
  synopsis?: string | null;
  /** When present the slide gets a "Simpan" button. */
  bookmark?: SaveEntry | null;
};

const INTERVAL_MS = 7000;
const SWIPE_PX = 50;

/**
 * Full-bleed featured slider.
 *
 * The cover (portrait poster) is shown sharp on the right; a dimmed, blurred
 * copy of it fills the stage behind. Copy sits bottom-left with the rating,
 * and the dots are pinned bottom-left.
 *
 * Auto-advance pauses on hover/focus, supports touch swipe, and never starts
 * under `prefers-reduced-motion`.
 */
export default function Hero({ slides }: { slides: HeroSlide[] }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(0);
  const count = slides.length;

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => setIndex((value) => (value + 1) % count), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, count, index]);

  if (!count) return null;

  const go = (next: number) => setIndex(((next % count) + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.nav.anime}
      className="relative h-[62svh] max-h-[640px] min-h-[420px] w-full overflow-hidden sm:h-[68svh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(event) => {
        touchX.current = event.touches[0]?.clientX ?? 0;
      }}
      onTouchEnd={(event) => {
        const dx = (event.changedTouches[0]?.clientX ?? 0) - touchX.current;
        if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {slides.map((slide, slideIndex) => {
        const active = slideIndex === index;
        const art = slide.poster ?? null;

        return (
          <div
            key={slide.href}
            role="group"
            aria-roledescription="slide"
            aria-label={`Slide ${slideIndex + 1} ${t.ui.slideOf} ${count}`}
            aria-hidden={!active}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              active ? "opacity-100" : "pointer-events-none opacity-0"
            )}
          >
            {art ? (
              <Image
                src={art}
                alt=""
                fill
                priority={slideIndex === 0}
                sizes="100vw"
                unoptimized
                referrerPolicy="no-referrer"
                className="scale-110 object-cover blur-2xl brightness-[0.45]"
              />
            ) : null}

            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

            {art ? (
              <div className="gutter absolute inset-x-0 bottom-0 mx-auto hidden max-w-[1800px] pb-16 md:block lg:pb-20">
                <div className="bg-card relative ml-auto aspect-[2/3] w-52 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-foreground/10 lg:w-64">
                  <Image
                    src={art}
                    alt={slide.title}
                    fill
                    sizes="256px"
                    unoptimized
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
              </div>
            ) : null}

            <div className="gutter absolute inset-x-0 bottom-0 mx-auto max-w-[1800px] pb-16 sm:pb-20">
              <div className="max-w-2xl">
                <h2 className="line-clamp-3 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
                  {slide.title}
                </h2>
                <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground/80">
                  <span className="font-bold text-primary">{slide.kind}</span>
                  {slide.meta ? (
                    <>
                      <span aria-hidden className="text-muted-foreground">
                        •
                      </span>
                      <span>{slide.meta}</span>
                    </>
                  ) : null}
                  {slide.rating ? (
                    <>
                      <span aria-hidden className="text-muted-foreground">
                        •
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-primary tabular-nums">
                        <Star className="size-4 fill-current" aria-hidden />
                        {slide.rating}
                      </span>
                    </>
                  ) : null}
                </p>
                {slide.synopsis ? (
                  <p className="mt-4 line-clamp-3 text-foreground/80">{slide.synopsis}</p>
                ) : null}

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={slide.href}
                    tabIndex={active ? 0 : -1}
                    className="press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-110"
                  >
                    <Play className="size-5 fill-current" aria-hidden />
                    {slide.action === "read" ? t.common.readNow : t.common.watchNow}
                  </Link>
                  {slide.bookmark ? (
                    <SaveButton
                      entry={slide.bookmark}
                      className={active ? "" : "pointer-events-none"}
                    />
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {count > 1 ? (
        <div className="absolute bottom-6 left-[max(var(--gut),env(safe-area-inset-left,0px))] z-10 flex gap-2">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.href}
              type="button"
              onClick={() => go(slideIndex)}
              aria-label={`${t.ui.goToSlide} ${slideIndex + 1}`}
              aria-current={slideIndex === index}
              className={cn(
                "h-1.5 rounded-lg transition-all",
                slideIndex === index
                  ? "w-8 bg-primary"
                  : "w-4 bg-foreground/40 hover:bg-foreground/60"
              )}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
