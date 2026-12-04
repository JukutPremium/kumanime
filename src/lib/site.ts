/**
 * Site identity. Kumanime only serves two things: anime (watch) and comics (read).
 * Change the name here and it flows through the header, footer, metadata and PWA manifest.
 */
export const SITE = {
  name: "Kumanime",
  shortName: "Kumanime",
  tagline: "Nonton anime & baca komik",
  description:
    "Nonton anime sub Indo terbaru dan baca komik, manga, manhwa, manhua online gratis. Update tiap hari, tanpa ribet, semua ada di Kumanime.",
  keywords: [
    "kumanime",
    "nonton anime sub indo",
    "streaming anime subtitle indonesia",
    "anime terbaru",
    "anime ongoing",
    "download anime",
    "baca komik online",
    "baca manga bahasa indonesia",
    "manhwa",
    "manhua",
    "jadwal rilis anime",
  ],
  ogImage: "/og-image.jpg",
  ogImageAlt: "Kumanime, tempat nonton anime sub Indo dan baca komik",
  logo: "/icons/icon-512.png",
  locale: "id_ID",
  lang: "id",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001").replace(/\/+$/, ""),
  twitter: "@rizkyhaksono",
  github: "https://github.com/rizkyhaksono/otakudesu-fe",
} as const;

/**
 * Navigation. The design uses a flat set of primary tabs (top bar on desktop,
 * bottom bar on mobile) and a drawer that adds the sub-pages of each section.
 */
export type NavLink = {
  href: string;
  label: string;
  description?: string;
  /** Key into `dictionary.nav`, used to translate the visible label. */
  key?: string;
};
export type NavGroup = { label: string; key?: string; items: readonly NavLink[] };
export type NavEntry = NavLink | NavGroup;

export const isNavGroup = (entry: NavEntry): entry is NavGroup => "items" in entry;

export const ANIME_LINKS: readonly NavLink[] = [
  { href: "/ongoing-anime/1", label: "Sedang tayang", key: "ongoing", description: "Episode terbaru tiap hari" },
  { href: "/completed-anime/1", label: "Selesai tayang", key: "completed", description: "Anime yang sudah tamat" },
  { href: "/schedules", label: "Jadwal rilis", key: "schedule", description: "Tahu hari rilis tiap judul" },
  { href: "/genres", label: "Genre", key: "genres", description: "Jelajahi per kategori" },
  { href: "/anime-list", label: "Daftar A-Z", key: "directory", description: "Seluruh katalog" },
];

export const COMIC_LINKS: readonly NavLink[] = [
  { href: "/comic", label: "Update terbaru", key: "latest", description: "Chapter yang baru rilis" },
  { href: "/comic/browse", label: "Jelajahi katalog", key: "browse", description: "Ribuan judul, bisa difilter" },
  { href: "/comic/genres", label: "Genre", key: "genres", description: "Action, romance, isekai…" },
];

/** Primary tabs: shown in the desktop top bar and the mobile bottom bar. */
export const PRIMARY_NAV: readonly (NavLink & { icon: "tv" | "book" | "calendar" | "compass" | "bookmark" })[] = [
  { href: "/", label: "Anime", key: "anime", icon: "tv" },
  { href: "/comic", label: "Komik", key: "comic", icon: "book" },
  { href: "/schedules", label: "Jadwal", key: "scheduleShort", icon: "calendar" },
  { href: "/genres", label: "Jelajahi", key: "explore", icon: "compass" },
  { href: "/bookmark", label: "Daftar saya", key: "myList", icon: "bookmark" },
];

export const NAV: readonly NavEntry[] = [
  { label: "Anime", key: "anime", items: ANIME_LINKS },
  { label: "Komik", key: "comic", items: COMIC_LINKS },
];

/** Flattened form, used by the footer and the sitemap. */
export const NAV_FLAT: readonly NavLink[] = [
  { href: "/", label: "Beranda" },
  ...ANIME_LINKS,
  ...COMIC_LINKS,
  { href: "/bookmark", label: "Bookmark", key: "bookmark" },
];

export const DEFAULT_OG_IMAGE = {
  url: `${SITE.url}${SITE.ogImage}`,
  width: 1200,
  height: 630,
  alt: SITE.ogImageAlt,
};

export function absoluteUrl(path = "/"): string {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * `hreflang` map for a path.
 *
 * The default locale is served unprefixed, so its alternate is the bare path,
 * that keeps every already-indexed URL as the canonical one while telling
 * search engines the other two are translations, not duplicates.
 */
export function localeAlternates(path = "/"): Record<string, string> {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return {
    id: absoluteUrl(clean),
    en: absoluteUrl(clean === "/" ? "/en" : `/en${clean}`),
    ja: absoluteUrl(clean === "/" ? "/ja" : `/ja${clean}`),
    "x-default": absoluteUrl(clean),
  };
}
