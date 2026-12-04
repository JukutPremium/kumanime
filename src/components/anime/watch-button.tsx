"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { getHistory } from "@/lib/storage";
import { useStoredValue } from "@/hooks/use-storage";
import { useI18n } from "@/lib/i18n/client";

/**
 * Primary call to action on a detail page: "Start watching E1" the first time,
 * "Continue E7" once there is history for this series.
 */
export default function WatchButton({
  seriesId,
  firstHref,
  firstNumber,
}: {
  seriesId: string;
  firstHref: string;
  firstNumber: number;
}) {
  const { t } = useI18n();
  const [history, mounted] = useStoredValue(getHistory, []);
  const last = mounted ? history.find((entry) => entry.id === seriesId) : undefined;
  const match = last ? /\/episodes\/(\d+)\/?$/.exec(last.href) : null;

  const href = match && last ? last.href : firstHref;
  const label = match
    ? `${t.ui.continueEp}${match[1]}`
    : `${t.ui.startEp1.replace("E1", `E${firstNumber}`)}`;

  return (
    <Link
      href={href}
      className="press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-110"
    >
      <Play className="size-5 fill-current" aria-hidden />
      {label}
    </Link>
  );
}
