import type { LucideIcon } from "lucide-react";
import type { DashboardNotification } from "@/lib/api/dashboard";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

interface FeedSectionProps {
  title: string;
  icon: LucideIcon;
  recent: DashboardNotification[];
  emptyMessage: string;
}

/**
 * Unread treatment matches mobile's dashboard-preview exactly: a small gold
 * dot before unread items, nothing else — no numeric badge (mobile never
 * shows one anywhere, confirmed by a repo-wide grep) and no bold text (that
 * heavier treatment is specific to mobile's dedicated full-screen list,
 * which this dashboard card doesn't have an equivalent of).
 */
export function FeedSection({ title, icon: Icon, recent, emptyMessage }: FeedSectionProps) {
  return (
    <section
      className="rounded-lg border p-6"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E0D8C3" }}
      aria-labelledby={`${title}-heading`}
    >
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

      {recent.length === 0 ? (
        <p className="mt-3 text-sm" style={{ color: "#4D5A5C" }}>
          {emptyMessage}
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {recent.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-2.5 border-b pb-3 last:border-b-0 last:pb-0"
              style={{ borderColor: "#EFE9DB" }}
            >
              {!item.is_read && (
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: "#C89A4E" }}
                  aria-hidden="true"
                />
              )}
              <div>
                <p className="text-sm" style={{ color: "#1E2A2C" }}>
                  {item.message}
                </p>
                <p className="mt-1 text-xs" style={{ color: "#8C8577" }}>
                  {formatDate(item.created_at)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
