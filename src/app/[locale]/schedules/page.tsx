import type { Metadata } from "next";
import { socialMeta } from "@/lib/seo";
import { localeAlternates } from "@/lib/site";
import { getOngoingAnime, getSchedule } from "@/services/anime";
import ScheduleBoard, { type ScheduleMeta } from "@/components/media/schedule-board";
import PageShell from "@/components/media/page-shell";
import EmptyState from "@/components/media/empty-state";
import { getDictionary } from "@/lib/i18n/server";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getDictionary(params);

  return {
    title: t.pages.schedule.title,
    description: t.pages.schedule.description,
    alternates: { canonical: "/schedules", languages: localeAlternates("/schedules") },
    ...socialMeta({ title: t.pages.schedule.title, description: t.pages.schedule.description, path: "/schedules" }),
  };
}

/**
 * The schedule endpoint only lists names. Posters and the latest episode come
 * from the ongoing list, joined by slug. Every call degrades to "no extras".
 */
async function getAiringMeta(): Promise<ScheduleMeta> {
  const MAX_PAGES = 8;
  const first = await getOngoingAnime(1).catch(() => null);
  if (!first) return {};

  const last = first.paginationData ? Math.min(first.paginationData.last_visible_page, MAX_PAGES) : 1;
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, last - 1) }, (_, i) => getOngoingAnime(i + 2).catch(() => null)),
  );

  const meta: ScheduleMeta = {};
  for (const page of [first, ...rest]) {
    for (const item of page?.ongoingAnimeData ?? []) {
      if (item.slug) meta[item.slug] = { poster: item.poster ?? null, episode: item.current_episode ?? null };
    }
  }
  return meta;
}

export default async function SchedulesPage({ params }: Props) {
  const { t } = await getDictionary(params);
  const [schedule, allMeta] = await Promise.all([getSchedule(), getAiringMeta()]);

  // Ship only the titles this page actually lists to the client.
  const meta: ScheduleMeta = {};
  for (const day of schedule) {
    for (const anime of day.anime_list) {
      const info = allMeta[anime.slug];
      if (info) meta[anime.slug] = info;
    }
  }

  return (
    <PageShell
      title={t.pages.schedule.title}
      description={t.pages.schedule.description}
      crumbs={[
        { label: t.crumbs.home, href: "/" },
        { label: t.crumbs.schedule, href: "/schedules" },
      ]}
      wide
    >
      {schedule.length ? (
        <ScheduleBoard days={schedule} meta={meta} />
      ) : (
        <EmptyState title={t.pages.schedule.emptyTitle} action={{ href: "/", label: t.common.back }} />
      )}
    </PageShell>
  );
}
