"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dices, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n/client";

/** Jumps to a random anime. The pick is made server-side so the full catalogue never ships to the browser. */
export default function RandomButton() {
  const router = useRouter();
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);

  const pick = async () => {
    if (busy) return;
    setBusy(true);
    toast(t.ui.randomLoading);
    try {
      const response = await fetch("/api/random", {
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
      });
      const body = (await response.json()) as { data?: { href?: string } };
      if (!body.data?.href) throw new Error("empty");
      router.push(body.data.href);
    } catch {
      toast(t.ui.randomFail);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void pick()}
      aria-label={t.ui.random}
      title={t.ui.random}
      disabled={busy}
      className="press grid size-11 shrink-0 place-items-center rounded-xl bg-card hover:bg-accent disabled:opacity-60"
    >
      {busy ? (
        <Loader2 className="size-5 animate-spin" aria-hidden />
      ) : (
        <Dices className="size-5" aria-hidden />
      )}
    </button>
  );
}
