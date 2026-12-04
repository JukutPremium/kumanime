"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getHistory } from "@/lib/storage";
import { useStoredValue } from "@/hooks/use-storage";
import { useI18n } from "@/lib/i18n/client";

/** "Start reading chapter 1" first, "Continue chapter 12" once this series is in history. */
export default function ReadButton({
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
  const match = last ? /\/chapter\/(\d+)\/?$/.exec(last.href) : null;

  const href = match && last ? last.href : firstHref;
  const label = match ? `${t.common.continue} ${match[1]}` : `${t.common.readNow} · ${firstNumber}`;

  return (
    <Link
      href={href}
      className="press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-110"
    >
      <BookOpen className="size-5" aria-hidden />
      {label}
    </Link>
  );
}
