import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { SponsorBasic } from "@/lib/api/auth";

interface SponsorMessagesCardProps {
  sponsorshipId: string;
  sponsor: SponsorBasic;
  unreadCount: number;
}

/**
 * Shown only to a sponsored member (i.e. someone else's Family Account
 * entry) — the mirror image of FamilyAccountSection's per-row message
 * link, for the side of the relationship that doesn't sponsor anyone
 * themselves and so would otherwise never see this thread at all.
 */
export function SponsorMessagesCard({ sponsorshipId, sponsor, unreadCount }: SponsorMessagesCardProps) {
  return (
    <Link
      href={`/family/${sponsorshipId}/messages`}
      className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-[#FAF8F3]"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E0D8C3" }}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{ backgroundColor: "#EDE6D6" }}
        >
          <MessageCircle size={16} color="#14333A" />
        </span>
        <div>
          <p className="text-sm font-medium" style={{ color: "#1E2A2C" }}>
            Messages with {sponsor.first_name}
          </p>
          <p className="text-xs" style={{ color: "#8C8577" }}>
            Your family sponsor
          </p>
        </div>
      </div>
      {unreadCount > 0 && (
        <span
          className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold"
          style={{ backgroundColor: "#C0823F", color: "#FFFFFF" }}
        >
          {unreadCount}
        </span>
      )}
    </Link>
  );
}
