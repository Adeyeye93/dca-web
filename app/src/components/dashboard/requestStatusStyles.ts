import type { Tone } from "@/components/app/Badge";
import type { ConciergeStatus } from "@/lib/api/concierge";
import type { HumanitarianCaseStatus } from "@/lib/api/humanitarian";
import type { RepatriationStatus } from "@/lib/api/repatriation";

/**
 * Each request status's chip colour. The wording comes from the Labels
 * section of the translation files (useLabels).
 */
export const HUMANITARIAN_STATUS_TONES: Record<HumanitarianCaseStatus, Tone> = {
  submitted: "blue",
  under_review: "purple",
  referred: "purple",
  direct_assistance_considered: "orange",
  closed: "neutral",
};

export const REPATRIATION_STATUS_TONES: Record<RepatriationStatus, Tone> = {
  requested: "blue",
  under_review: "purple",
  approved: "green",
  in_progress: "orange",
  completed: "green",
  declined: "red",
};

export const CONCIERGE_STATUS_TONES: Record<ConciergeStatus, Tone> = {
  submitted: "blue",
  under_review: "purple",
  arrangements_in_progress: "orange",
  completed: "green",
  unable_to_assist: "neutral",
};
