import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export interface StatusStyle {
  label: string;
  bg: string;
  text: string;
  border: string;
}

interface RequestLike {
  id: string;
  status: string;
  created_at: string;
}

interface RequestsSummaryProps<T extends RequestLike> {
  title: string;
  icon: LucideIcon;
  openCount: number;
  recent: T[];
  statusStyles: Record<string, StatusStyle>;
  emptyMessage: string;
  /** Different request types don't share a common "display text" field (e.g. repatriation
   * has no `summary` — just `destination_country`), so the caller supplies this instead
   * of assuming a shape. */
  getDisplayText: (item: T) => string;
  /** Omit when there's no detail page for this request type yet — renders a plain row instead of a link. */
  detailHrefBase?: string;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

export function RequestsSummary<T extends RequestLike>({
  title,
  icon: Icon,
  openCount,
  recent,
  statusStyles,
  emptyMessage,
  getDisplayText,
  detailHrefBase,
}: RequestsSummaryProps<T>) {
  return (
    <section
      className="rounded-lg border p-6"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E0D8C3" }}
      aria-labelledby={`${title}-heading`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={16} color="#4D5A5C" />
          <h2
            id={`${title}-heading`}
            className="text-sm font-medium uppercase tracking-wide"
            style={{ color: "#4D5A5C" }}
          >
            {title}
          </h2>
        </div>
        {openCount > 0 && (
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ backgroundColor: "#E7EDEE", color: "#1E4750" }}
          >
            {openCount} open
          </span>
        )}
      </div>

      {recent.length === 0 ? (
        <p className="mt-3 text-sm" style={{ color: "#4D5A5C" }}>
          {emptyMessage}
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {recent.map((item) => {
            const style = statusStyles[item.status] ?? {
              label: item.status,
              bg: "#EFECE6",
              text: "#5C5852",
              border: "#DCD6CC",
            };
            const content = (
              <>
                <span className="line-clamp-1">{getDisplayText(item)}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <span
                    className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium"
                    style={{ backgroundColor: style.bg, color: style.text, borderColor: style.border }}
                  >
                    {style.label}
                  </span>
                  <span className="text-xs" style={{ color: "#8C8577" }}>
                    {formatDate(item.created_at)}
                  </span>
                </span>
              </>
            );
            return (
              <li key={item.id}>
                {detailHrefBase ? (
                  <Link
                    href={`${detailHrefBase}/${item.id}`}
                    className="flex flex-col gap-1 rounded border px-4 py-3 text-sm transition-colors hover:bg-[#FAF8F3] sm:flex-row sm:items-center sm:justify-between"
                    style={{ borderColor: "#E0D8C3", color: "#1E2A2C" }}
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    className="flex flex-col gap-1 rounded border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                    style={{ borderColor: "#E0D8C3", color: "#1E2A2C" }}
                  >
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
