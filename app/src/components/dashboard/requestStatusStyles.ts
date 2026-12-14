import type { Tone } from "@/components/app/Badge";
import type { HumanitarianCaseStatus } from "@/lib/api/humanitarian";
import type { RepatriationStatus } from "@/lib/api/repatriation";

/**
 * `tone` drives the kit's status chips. bg, text and border are the older
 * colours, still read by the humanitarian list and detail pages until they
 * move to the new design.
 */
export interface StatusStyle {
  label: string;
  tone: Tone;
  bg: string;
  text: string;
  border: string;
}

export const HUMANITARIAN_STATUS_STYLES: Record<HumanitarianCaseStatus, StatusStyle> = {
  submitted: { label: "Submitted", tone: "blue", bg: "#EAF0F5", text: "#3F5C74", border: "#C9D9E4" },
  under_review: { label: "Under review", tone: "purple", bg: "#E7EDEE", text: "#1E4750", border: "#C4D4D6" },
  referred: { label: "Referred", tone: "purple", bg: "#F0EAF5", text: "#5C4A74", border: "#DACDE4" },
  direct_assistance_considered: {
    label: "Direct assistance considered",
    tone: "orange",
    bg: "#F5EBDA",
    text: "#8A5F22",
    border: "#E4CFA6",
  },
  closed: { label: "Closed", tone: "neutral", bg: "#EFECE6", text: "#5C5852", border: "#DCD6CC" },
};

export const REPATRIATION_STATUS_STYLES: Record<RepatriationStatus, StatusStyle> = {
  requested: { label: "Requested", tone: "blue", bg: "#EAF0F5", text: "#3F5C74", border: "#C9D9E4" },
  under_review: { label: "Under review", tone: "purple", bg: "#E7EDEE", text: "#1E4750", border: "#C4D4D6" },
  approved: { label: "Approved", tone: "green", bg: "#E8EFE9", text: "#3B6B4F", border: "#C6DACB" },
  in_progress: { label: "In progress", tone: "orange", bg: "#F5EBDA", text: "#8A5F22", border: "#E4CFA6" },
  completed: { label: "Completed", tone: "green", bg: "#E8EFE9", text: "#3B6B4F", border: "#C6DACB" },
  declined: { label: "Declined", tone: "red", bg: "#EFECE6", text: "#5C5852", border: "#DCD6CC" },
};
