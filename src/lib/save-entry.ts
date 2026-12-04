import type { BookmarkEntry } from "@/lib/storage";

export type SaveEntry = Omit<BookmarkEntry, "at">;

/**
 * Derive a bookmark identity from a catalogue link.
 *
 * Kept out of the client component file on purpose: server components call
 * this while rendering, and a function exported from a `"use client"` module
 * cannot be invoked on the server.
 *
 * Only first-party anime and comic pages can be saved.
 */
export function entryFromHref(
  href: string,
  title: string,
  poster?: string | null,
): SaveEntry | null {
  const match = /^\/(anime|comic)\/([^/?#]+)\/?$/.exec(href);
  if (!match) return null;
  const kind = match[1] as "anime" | "comic";
  return { kind, id: `${kind}:${match[2]}`, title, href, poster: poster ?? null };
}
