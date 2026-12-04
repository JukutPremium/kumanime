import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { cn } from "@/lib/utils";
import { DEFAULT_LOCALE, DICTIONARIES, isLocale, LOCALES } from "@/lib/i18n/dictionaries";
import SupportOnboarding from "@/components/onboarding/onboarding";
import Providers from "./providers";
import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";
import JsonLd from "@/components/seo/json-ld";
import { DEFAULT_OG_IMAGE, SITE, absoluteUrl, localeAlternates } from "@/lib/site";

/*
 * Fonts are self-hosted (IBM Plex, SIL OFL) rather than pulled through
 * `next/font/google`, so the production build is hermetic, it works in Docker
 * and CI with no network, and no request leaves the browser for Google.
 */
const plexSans = localFont({
  src: [
    { path: "../../fonts/IBMPlexSans-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/IBMPlexSans-500.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/IBMPlexSans-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/IBMPlexSans-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-plex-sans",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

/* Metadata (episode numbers, ratings, durations) reads as data, not prose. */
const plexMono = localFont({
  src: [
    { path: "../../fonts/IBMPlexMono-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/IBMPlexMono-500.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/IBMPlexMono-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

const BASE_METADATA: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [...SITE.keywords],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  category: "entertainment",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    url: SITE.url,
    title: `${SITE.name} | ${SITE.tagline}`,
    description: SITE.description,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    site: SITE.twitter,
    title: `${SITE.name} | ${SITE.tagline}`,
    description: SITE.description,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1013" },
  ],
};

/**
 * Locale-aware metadata.
 *
 * `hreflang` declares the three locales as translations of one another rather
 * than duplicate content, and the default stays unprefixed so every URL that is
 * already indexed remains the canonical one.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;

  return {
    ...BASE_METADATA,
    alternates: {
      canonical: absoluteUrl("/"),
      languages: localeAlternates("/"),
    },
    openGraph: { ...BASE_METADATA.openGraph, locale },
  };
}

/**
 * One statically generated tree per locale. `generateStaticParams` is what keeps
 * every page prerenderable, the alternative, reading the language from a
 * cookie, makes the whole app dynamic.
 */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const t = DICTIONARIES[locale];

  return (
    // The server paints dark by default; the client restores saved preferences.
    // Suppress the expected class change when a saved light theme is applied.
    <html lang={locale} className="dark" suppressHydrationWarning>
      <body
        className={cn("min-h-dvh antialiased", plexSans.variable, plexMono.variable)}
      >
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${SITE.url}/#organization`,
                name: SITE.name,
                url: SITE.url,
                logo: { "@type": "ImageObject", url: absoluteUrl(SITE.logo), width: 512, height: 512 },
                image: absoluteUrl(SITE.ogImage),
                sameAs: [SITE.github],
              },
              {
                "@type": "WebSite",
                "@id": `${SITE.url}/#website`,
                name: SITE.name,
                alternateName: "Kuma Anime",
                url: SITE.url,
                description: SITE.description,
                inLanguage: "id-ID",
                publisher: { "@id": `${SITE.url}/#organization` },
                potentialAction: {
                  "@type": "SearchAction",
                  target: {
                    "@type": "EntryPoint",
                    urlTemplate: absoluteUrl("/search?q={search_term_string}"),
                  },
                  "query-input": "required name=search_term_string",
                },
              },
            ],
          }}
        />
        <Providers locale={locale}>
          <SupportOnboarding>
            <a
              href="#main"
              className="sr-only bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
            >
              {t.common.skipToContent}
            </a>
            <div className="flex min-h-dvh flex-col">
              <SiteHeader />
              <main id="main" className="flex-1">
                {children}
              </main>
              <SiteFooter />
            </div>
          </SupportOnboarding>
        </Providers>
      </body>
    </html>
  );
}
