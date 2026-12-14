import type { AccountStatus } from "@/lib/api/auth";
import { StatusPill, type Tone } from "@/components/app/Badge";

/**
 * One entry per real status, each with its own look; no status falls back to
 * the "active" one. Calm, not alarming: grace reads as "needs attention",
 * inactive as neutral rather than a failure.
 */
const STATUS_CONFIG: Record<AccountStatus, { label: string; tone: Tone; description: string }> = {
  submitted: { label: "Submitted", tone: "blue", description: "Your application has been received." },
  pending: { label: "Pending review", tone: "purple", description: "Our team is reviewing your membership." },
  active: { label: "Active", tone: "green", description: "Your membership is active and in good standing." },
  grace: { label: "Grace period", tone: "orange", description: "Your membership needs attention to stay active." },
  inactive: { label: "Inactive", tone: "neutral", description: "Your membership is currently inactive." },
};

export function accountStatusLabel(status: AccountStatus): string {
  return STATUS_CONFIG[status].label;
}

export function StatusBadge({
  status,
  showDescription = false,
}: {
  status: AccountStatus;
  showDescription?: boolean;
}) {
  const config = STATUS_CONFIG[status];
  return (
    <div className="inline-flex flex-col items-start gap-1">
      <StatusPill tone={config.tone}>{config.label}</StatusPill>
      {showDescription && <span className="text-sm text-muted">{config.description}</span>}
    </div>
  );
}
