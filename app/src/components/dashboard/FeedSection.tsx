import { Card } from "@/components/app/Card";
import { useTranslations } from "next-intl";
import { Tag } from "@/components/app/Badge";
import type { DashboardNotification } from "@/lib/api/dashboard";
import { formatDateTime } from "./formatDate";

interface FeedSectionProps {
  id: string;
  title: string;
  recent: DashboardNotification[];
  emptyMessage: string;
}

/**
 * A short list of dated messages, laid out like the kit's "Upcoming Agenda":
 * a date tag, the message, then whether it's new. Unread items get the blue
 * tag; read ones stay grey.
 */
export function FeedSection({ id, title, recent, emptyMessage }: FeedSectionProps) {
  const t = useTranslations("Dashboard.feed");
  return (
    <Card id={id} title={title} titleId={`${id}-heading`}>
      {recent.length === 0 ? (
        <p className="text-sm text-muted">{emptyMessage}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {recent.map((item) => (
            <li key={item.id} className="flex flex-col items-start gap-2 py-1">
              <Tag tone={item.is_read ? "neutral" : "blue"}>{formatDateTime(item.created_at)}</Tag>
              <p dir="auto" className="text-sm font-medium leading-[1.45] text-ink">{item.message}</p>
              {!item.is_read && <p className="text-xs leading-[1.45] text-muted">{t("new")}</p>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
