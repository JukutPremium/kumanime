import { NextResponse } from "next/server";
import { getAnimeList } from "@/services/anime";

// A different title on every call; never cache the pick itself.
export const dynamic = "force-dynamic";

/**
 * Picks a random anime from the A-Z directory. The directory is cached for a
 * day by the service layer, so this costs no upstream request on most calls.
 */
export async function GET() {
  const groups = await getAnimeList();
  const slugs = groups.flatMap((group) =>
    group.anime_list.map((item) => item.slug).filter((slug): slug is string => Boolean(slug)),
  );

  if (!slugs.length) {
    return NextResponse.json({ error: "Directory unavailable" }, { status: 503 });
  }

  const slug = slugs[Math.floor(Math.random() * slugs.length)];
  return NextResponse.json({ data: { href: `/anime/${slug}` } }, { headers: { "Cache-Control": "no-store" } });
}
