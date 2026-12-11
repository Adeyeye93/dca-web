import { apiFetch } from "./browserClient";
import { parseApiError } from "./errors";
import type { Paginated } from "./types";

export type HumanitarianCaseStatus =
  | "submitted"
  | "under_review"
  | "referred"
  | "direct_assistance_considered"
  | "closed";

export type EligibilityCategory =
  | "refugee_asylum_seeker"
  | "internally_displaced"
  | "prisoner_family_affected_by_incarceration"
  | "new_immigrant_hardship"
  | "displacement_or_humanitarian_emergency"
  | "other_vulnerable_approved_program";

export const ELIGIBILITY_CATEGORY_OPTIONS: { value: EligibilityCategory; label: string }[] = [
  { value: "refugee_asylum_seeker", label: "Refugee / asylum-seeking community" },
  { value: "internally_displaced", label: "Internally displaced person" },
  {
    value: "prisoner_family_affected_by_incarceration",
    label: "Prisoner or family affected by incarceration",
  },
  { value: "new_immigrant_hardship", label: "New immigrant experiencing serious hardship" },
  {
    value: "displacement_or_humanitarian_emergency",
    label: "Family affected by displacement or humanitarian emergency",
  },
  {
    value: "other_vulnerable_approved_program",
    label: "Other vulnerable person within an approved DCA program",
  },
];

// No member/staff serializer split on this module — every field is visible
// to the owning member (row-level owner-or-staff gating only, no field hiding).
export interface HumanitarianCase {
  id: string;
  submitted_by: number;
  eligibility_category: EligibilityCategory;
  summary: string;
  status: HumanitarianCaseStatus;
  assigned_to: number | null;
  closed_at: string | null;
  closed_reason: string;
  created_at: string;
  updated_at: string;
}

export async function listHumanitarianCases(): Promise<Paginated<HumanitarianCase>> {
  const response = await apiFetch("/humanitarian/cases/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Paginated<HumanitarianCase>;
}

export async function getHumanitarianCase(id: string): Promise<HumanitarianCase> {
  const response = await apiFetch(`/humanitarian/cases/${encodeURIComponent(id)}/`);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as HumanitarianCase;
}

export interface CreateHumanitarianCasePayload {
  eligibility_category: EligibilityCategory;
  summary: string;
}

export async function createHumanitarianCase(
  payload: CreateHumanitarianCasePayload
): Promise<HumanitarianCase> {
  const response = await apiFetch("/humanitarian/cases/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as HumanitarianCase;
}
