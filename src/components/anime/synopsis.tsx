"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/client";

/** Four-line synopsis with a "Read more" toggle. */
export default function Synopsis({ text, className }: { text: string; className?: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className={className}>
      <p
        className={cn(
          "max-w-[75ch] leading-relaxed whitespace-pre-line text-foreground/85",
          !open && "line-clamp-4"
        )}
      >
        {text}
      </p>
      {text.length > 220 ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="mt-2 text-sm text-primary hover:underline"
        >
          {open ? t.ui.readLess : t.ui.readMore}
        </button>
      ) : null}
    </div>
  );
}
