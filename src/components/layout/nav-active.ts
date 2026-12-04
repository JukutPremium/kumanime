import { LOCALES } from "@/lib/i18n/dictionaries";

/** Drop a leading `/en` or `/ja` so the same rules work for every locale. */
export function stripLocale(pathname: string): string {
  for (const locale of LOCALES) {
    if (pathname === `/${locale}`) return "/";
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(`/${locale}`.length);
  }
  return pathname || "/";
}

const SECTIONS: Record<string, readonly string[]> = {
  "/": ["/anime", "/ongoing-anime", "/completed-anime", "/anime-list", "/batch"],
  "/comic": ["/comic"],
  "/schedules": ["/schedules"],
  "/genres": ["/genres"],
  "/bookmark": ["/bookmark"],
};

/** Which primary tab owns the current page. Anime owns the home page and every anime route. */
export function isActiveTab(pathname: string, href: string): boolean {
  const path = stripLocale(pathname);
  if (href === "/") return path === "/" || SECTIONS["/"].some((p) => path === p || path.startsWith(`${p}/`));
  const prefixes = SECTIONS[href] ?? [href];
  return prefixes.some((p) => path === p || path.startsWith(`${p}/`));
}
