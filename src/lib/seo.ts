import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE, absoluteUrl } from "@/lib/site";

/**
 * Build a meta description.
 *
 * Upstream text fields are often present but empty (`""`), and `??` only falls
 * through on null/undefined, which silently produced pages with no description
 * at all. This treats blank as missing.
 */
type SocialInput = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "book" | "video.tv_show" | "video.episode";
  image?: string | null;
};

/**
 * Open Graph + Twitter card for a page. Falls back to the site's default
 * share image, so a page without its own poster never shares as a blank link.
 */
export function socialMeta({ title, description, path, type = "website", image }: SocialInput): Pick<Metadata, "openGraph" | "twitter"> {
  const images = image ? [{ url: image, alt: title }] : [DEFAULT_OG_IMAGE];
  return {
    openGraph: { type, title, description, url: absoluteUrl(path), siteName: SITE.name, images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

export function metaDescription(primary: string | null | undefined, fallback: string): string {
  const text = primary?.trim();
  if (!text) return fallback;
  return text.length > 300 ? `${text.slice(0, 297).trimEnd()}…` : text;
}
