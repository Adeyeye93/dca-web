import type { Tone } from "@/components/app/Badge";
import type { ConciergeStatus } from "@/lib/api/concierge";
import type { HumanitarianCaseStatus } from "@/lib/api/humanitarian";
import type { RepatriationStatus } from "@/lib/api/repatriation";

/** A request status's wording and chip colour. */
export interface StatusStyle {
  label: string;
  tone: Tone;
}

export const HUMANITARIAN_STATUS_STYLES: Record<HumanitarianCaseStatus, StatusStyle> = {
  submitted: { label: "Submitted", tone: "blue" },
  under_review: { label: "Under review", tone: "purple" },
  referred: { label: "Referred", tone: "purple" },
  direct_assistance_considered: { label: "Direct assistance considered", tone: "orange" },
  closed: { label: "Closed", tone: "neutral" },
};

export const REPATRIATION_STATUS_STYLES: Record<RepatriationStatus, StatusStyle> = {
  requested: { label: "Requested", tone: "blue" },
  under_review: { label: "Under review", tone: "purple" },
  approved: { label: "Approved", tone: "green" },
  in_progress: { label: "In progress", tone: "orange" },
  completed: { label: "Completed", tone: "green" },
  declined: { label: "Declined", tone: "red" },
};

/** Labels from the API module; tones chosen to match the other two request types. */
export const CONCIERGE_STATUS_TONES: Record<ConciergeStatus, Tone> = {
  submitted: "blue",
  under_review: "purple",
  arrangements_in_progress: "orange",
  completed: "green",
  unable_to_assist: "neutral",
};
