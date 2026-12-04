import type { ReactNode } from "react";
import Link from "next/link";
import { Play, Star } from "lucide-react";
import PosterImage from "@/components/media/poster-image";
import { QuickSave } from "@/components/history/quick-save";
import { entryFromHref } from "@/lib/save-entry";
import { cn } from "@/lib/utils";

export type PosterCardProps = {
  href: string;
  title: string;
  poster?: string | null;
  /** Small tag rendered over the poster, e.g. "Eps 12". */
  badge?: string | null;
  /** Secondary line under the title. */
  meta?: string | null;
  rating?: string | number | null;
  accent?: "ongoing" | "completed" | "none";
  priority?: boolean;
  sizes?: string;
  /** Shown instead of the neutral tile when there is no artwork at all. */
  fallback?: ReactNode;
};

const DEFAULT_SIZES =
  "(min-width: 1536px) 12vw, (min-width: 1280px) 14vw, (min-width: 1024px) 16vw, (min-width: 640px) 25vw, 45vw";

/**
 * The single card used across anime and comics: a rounded poster with a soft
 * ring, a rating chip bottom-left and a play button that fades in on hover.
 */
export default function PosterCard({
  href,
  title,
  poster,
  badge,
  meta,
  rating,
  accent = "none",
  priority = false,
  sizes = DEFAULT_SIZES,
  fallback,
}: PosterCardProps) {
  const entry = entryFromHref(href, title, poster);

  return (
    <div className="group relative">
      <Link
        href={href}
        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <article className="flex h-full flex-col">
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-card ring-1 ring-foreground/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/40 group-hover:ring-primary/70">
            <PosterImage
              src={poster}
              alt=""
              sizes={sizes}
              priority={priority}
              fallback={fallback}
              className="transition duration-300 group-hover:scale-[1.04]"
            />

            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 grid place-items-center bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
                <Play className="size-5 fill-current" />
              </span>
            </span>

            {badge ? (
              <span
                className={cn(
                  "absolute top-2 left-2 max-w-[80%] truncate rounded-lg px-2 py-0.5 text-[0.7rem] leading-tight font-semibold",
                  accent === "ongoing" && "bg-primary text-primary-foreground",
                  accent === "completed" && "bg-completed text-background",
                  accent === "none" && "bg-black/70 text-white"
                )}
              >
                {badge}
              </span>
            ) : null}

            {rating ? (
              <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2 py-0.5 text-xs font-bold text-primary tabular-nums">
                <Star className="size-3 fill-current" aria-hidden />
                {rating}
              </span>
            ) : null}
          </div>

          {/* Fixed heights keep every card in a shelf the same height: two clamped title lines plus one meta line. */}
          <div className="flex flex-1 flex-col pt-2">
            <h3 className="line-clamp-2 h-10 text-sm leading-5 font-medium transition-colors group-hover:text-primary">
              {title}
            </h3>
            <p className="mt-0.5 h-4 truncate text-xs leading-4 text-muted-foreground">
              {meta ?? ""}
            </p>
          </div>
        </article>
      </Link>
      {entry ? <QuickSave entry={entry} /> : null}
    </div>
  );
}
