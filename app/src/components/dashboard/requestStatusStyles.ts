import type { StatusStyle } from "./RequestsSummary";
import type { HumanitarianCaseStatus } from "@/lib/api/humanitarian";
import type { RepatriationStatus } from "@/lib/api/repatriation";

export const HUMANITARIAN_STATUS_STYLES: Record<HumanitarianCaseStatus, StatusStyle> = {
  submitted: { label: "Submitted", bg: "#EAF0F5", text: "#3F5C74", border: "#C9D9E4" },
  under_review: { label: "Under review", bg: "#E7EDEE", text: "#1E4750", border: "#C4D4D6" },
  referred: { label: "Referred", bg: "#F0EAF5", text: "#5C4A74", border: "#DACDE4" },
  direct_assistance_considered: {
    label: "Direct assistance considered",
    bg: "#F5EBDA",
    text: "#8A5F22",
    border: "#E4CFA6",
  },
  closed: { label: "Closed", bg: "#EFECE6", text: "#5C5852", border: "#DCD6CC" },
};

export const REPATRIATION_STATUS_STYLES: Record<RepatriationStatus, StatusStyle> = {
  requested: { label: "Requested", bg: "#EAF0F5", text: "#3F5C74", border: "#C9D9E4" },
  under_review: { label: "Under review", bg: "#E7EDEE", text: "#1E4750", border: "#C4D4D6" },
  approved: { label: "Approved", bg: "#E8EFE9", text: "#3B6B4F", border: "#C6DACB" },
  in_progress: { label: "In progress", bg: "#F5EBDA", text: "#8A5F22", border: "#E4CFA6" },
  completed: { label: "Completed", bg: "#E8EFE9", text: "#3B6B4F", border: "#C6DACB" },
  declined: { label: "Declined", bg: "#EFECE6", text: "#5C5852", border: "#DCD6CC" },
};
