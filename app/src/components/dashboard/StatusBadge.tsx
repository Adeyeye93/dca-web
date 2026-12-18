import type { AccountStatus } from "@/lib/api/auth";
import { StatusPill, type Tone } from "@/components/app/Badge";
import { useLabels } from "@/i18n/useLabels";

/**
 * One colour per real status; no status falls back to the "active" look.
 * Calm, not alarming: grace reads as "needs attention", inactive as neutral
 * rather than a failure. Wording comes from Labels.accountStatus.
 */
const STATUS_TONE: Record<AccountStatus, Tone> = {
  submitted: "blue",
  pending: "purple",
  active: "green",
  grace: "orange",
  inactive: "neutral",
};

export function StatusBadge({
  status,
  showDescription = false,
}: {
  status: AccountStatus;
  showDescription?: boolean;
}) {
  const labels = useLabels();
  return (
    <div className="inline-flex flex-col items-start gap-1">
      <StatusPill tone={STATUS_TONE[status]}>{labels.accountStatus(status)}</StatusPill>
      {showDescription && <span className="text-sm text-muted">{labels.accountStatusDescription(status)}</span>}
    </div>
  );
}
