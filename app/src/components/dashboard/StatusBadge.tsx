import type { AccountStatus } from "@/lib/api/auth";

/**
 * One entry per real status. Deliberately five distinct treatments — no
 * status is allowed to silently fall back to the "active" look. Colors are
 * calm, not alarm-driven: grace reads as "needs attention" rather than an
 * error, inactive reads as neutral rather than a failure state.
 */
const STATUS_CONFIG: Record<
  AccountStatus,
  { label: string; bg: string; text: string; border: string; description: string }
> = {
  submitted: {
    label: "Submitted",
    bg: "#EAF0F5",
    text: "#3F5C74",
    border: "#C9D9E4",
    description: "Your application has been received.",
  },
  pending: {
    label: "Pending review",
    bg: "#E7EDEE",
    text: "#1E4750",
    border: "#C4D4D6",
    description: "Our team is reviewing your membership.",
  },
  active: {
    label: "Active",
    bg: "#E8EFE9",
    text: "#3B6B4F",
    border: "#C6DACB",
    description: "Your membership is active and in good standing.",
  },
  grace: {
    label: "Grace period",
    bg: "#F5EBDA",
    text: "#8A5F22",
    border: "#E4CFA6",
    description: "Your membership needs attention to stay active.",
  },
  inactive: {
    label: "Inactive",
    bg: "#EFECE6",
    text: "#5C5852",
    border: "#DCD6CC",
    description: "Your membership is currently inactive.",
  },
};

export function StatusBadge({
  status,
  showDescription = false,
}: {
  status: AccountStatus;
  showDescription?: boolean;
}) {
  const config = STATUS_CONFIG[status];

  return (
    <div className="inline-flex flex-col gap-1">
      <span
        className="inline-flex w-fit items-center rounded-full border px-3 py-1 text-sm font-medium"
        style={{ backgroundColor: config.bg, color: config.text, borderColor: config.border }}
      >
        {config.label}
      </span>
      {showDescription && (
        <span className="text-sm" style={{ color: "#4D5A5C" }}>
          {config.description}
        </span>
      )}
    </div>
  );
}
