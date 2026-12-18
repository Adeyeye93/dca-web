import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/app/Card";
import { ButtonLink } from "@/components/app/Button";
import { StatusPill } from "@/components/app/Badge";
import type { SponsorBasic } from "@/lib/api/auth";

interface SponsorMessagesCardProps {
  sponsorshipId: string;
  sponsor: SponsorBasic;
  unreadCount: number;
}

/**
 * Shown only to a sponsored member: the other side of the family messages
 * thread, for someone who doesn't sponsor anyone and so has no family page
 * entry for it.
 */
export function SponsorMessagesCard({ sponsorshipId, sponsor, unreadCount }: SponsorMessagesCardProps) {
  const t = useTranslations("Dashboard.sponsor");
  return (
    <Card title={t("title")} titleId="sponsor-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center bg-wash text-ink">
            <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">
              <bdi>{sponsor.first_name} {sponsor.last_name}</bdi>
            </p>
            <p className="text-xs text-muted">{t("text")}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && <StatusPill tone="blue">{t("unread", { count: unreadCount })}</StatusPill>}
          <ButtonLink href={`/family/${sponsorshipId}/messages`} variant="secondary">
            {t("open")}
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}
