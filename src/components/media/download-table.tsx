import type { DownloadGroup } from "@/types/api";

/**
 * Download links laid out as a real table: one row per resolution, providers as
 * flat blocks. The API has always returned this data; it was previously dumped
 * as an undifferentiated list.
 */
export default function DownloadTable({
  title,
  groups,
}: {
  title: string;
  groups: DownloadGroup[];
}) {
  const usable = groups.filter((group) => group.urls.length > 0);
  if (!usable.length) return null;

  return (
    <div>
      <p className="mb-2 text-sm text-muted-foreground">{title}</p>
      <div className="divide-y overflow-hidden rounded-xl border bg-card">
        {usable.map((group, index) => (
          <div
            key={`${group.resolution}-${index}`}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3"
          >
            <span className="w-20 shrink-0 font-mono text-sm font-semibold uppercase tabular-nums">
              {group.resolution?.trim() || "-"}
            </span>
            {group.file_size ? (
              <span className="w-20 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                {group.file_size}
              </span>
            ) : null}
            <ul className="flex flex-wrap gap-2">
              {group.urls.map((link) => (
                <li key={`${link.provider}-${link.url}`}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex h-9 items-center rounded-lg border px-3 text-sm transition-colors hover:border-foreground/40 hover:bg-accent"
                  >
                    {link.provider?.trim() || "Link"}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
