import { apiOr } from "@/lib/api";
import type { SearchResult } from "@/types/api";

/** The site only carries anime and comics; every other kind the backend knows is dropped. */
const KEEP = new Set(["anime", "comic"]);

export const omniSearch = async (q: string): Promise<SearchResult> => {
  const result = await apiOr<SearchResult>(`/api/v1/search?q=${encodeURIComponent(q)}`, {
    query: q,
    total: 0,
    hits: [],
    counts: { anime: 0, comic: 0, movie: 0, tv_series: 0, radio: 0 },
  }, { revalidate: 0 });

  const hits = result.hits.filter((hit) => KEEP.has(hit.kind));
  return {
    ...result,
    hits,
    total: hits.length,
    counts: { ...result.counts, movie: 0, tv_series: 0, radio: 0 },
  };
};
