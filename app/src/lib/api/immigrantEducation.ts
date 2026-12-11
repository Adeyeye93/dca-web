import { apiFetch } from "./browserClient";
import { parseApiError } from "./errors";
import type { Paginated } from "./types";

// ---------------------------------------------------------------------------
// Resource library — GET is genuinely public (AllowAny) on the backend, so
// callers of listEducationResources/getEducationResource work whether or not
// the visitor is logged in.
// ---------------------------------------------------------------------------

export type ResourceCategory =
  | "local_institutions"
  | "documentation"
  | "housing"
  | "financial_literacy"
  | "education_system"
  | "workplace_culture"
  | "other";

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
  local_institutions: "Understanding Local Institutions",
  documentation: "Documentation",
  housing: "Housing",
  financial_literacy: "Financial Literacy",
  education_system: "Education System",
  workplace_culture: "Workplace Culture",
  other: "Other",
};

/**
 * `body` and `external_url` are independent optional strings, not mutually
 * exclusive — the backend only requires at least one to be non-empty, so
 * both can legally be present. Prefer rendering `body` when non-empty, and
 * always show `external_url` as a link if present too.
 */
export interface EducationResource {
  id: string;
  title: string;
  category: ResourceCategory;
  body: string;
  external_url: string;
  published_at: string | null;
  author: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export async function listEducationResources(): Promise<Paginated<EducationResource>> {
  const response = await apiFetch("/immigrant-education/resources/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Paginated<EducationResource>;
}

export async function getEducationResource(id: string): Promise<EducationResource> {
  const response = await apiFetch(`/immigrant-education/resources/${encodeURIComponent(id)}/`);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as EducationResource;
}

// ---------------------------------------------------------------------------
// Seminars — member-only (any authenticated role, not literally role="member").
// ---------------------------------------------------------------------------

export type SeminarStatus = "scheduled" | "cancelled";

export interface Seminar {
  id: string;
  title: string;
  description: string;
  starts_at: string;
  status: SeminarStatus;
  created_by: number;
  registration_count: number;
  is_registered: boolean;
  created_at: string;
  updated_at: string;
}

export async function listSeminars(): Promise<Paginated<Seminar>> {
  const response = await apiFetch("/immigrant-education/seminars/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Paginated<Seminar>;
}

export interface SeminarRegistration {
  id: string;
  seminar: string;
  member: number;
  created_at: string;
}

/** Idempotent: registering again just returns the existing registration (200, not 201) rather than erroring. */
export async function registerForSeminar(seminarId: string): Promise<SeminarRegistration> {
  const response = await apiFetch(
    `/immigrant-education/seminars/${encodeURIComponent(seminarId)}/register/`,
    { method: "POST" }
  );
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as SeminarRegistration;
}

/** The backend 404s if you weren't registered — treated here as a no-op success, not an error, since the end state (not registered) is what the caller wanted either way. */
export async function unregisterFromSeminar(seminarId: string): Promise<void> {
  const response = await apiFetch(
    `/immigrant-education/seminars/${encodeURIComponent(seminarId)}/register/`,
    { method: "DELETE" }
  );
  if (!response.ok && response.status !== 404) {
    throw await parseApiError(response);
  }
}

// ---------------------------------------------------------------------------
// Career / resettlement referrals — member-only, browsable directory.
// `provider` is the literal same Provider model/table Humanitarian's own
// staff-only referral system uses (cross-app import on the backend, not a
// parallel copy), so this app has no way to create Providers itself.
// ---------------------------------------------------------------------------

export type CareerReferralCategory =
  | "credential_evaluation"
  | "professional_licensing"
  | "job_search_resources"
  | "training_programs"
  | "other";

export const CAREER_REFERRAL_CATEGORY_LABELS: Record<CareerReferralCategory, string> = {
  credential_evaluation: "Credential Evaluation",
  professional_licensing: "Professional Licensing Guidance",
  job_search_resources: "Job-Search Resources",
  training_programs: "Training Programs",
  other: "Other",
};

export interface Provider {
  id: string;
  name: string;
  description: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  website: string;
  notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CareerReferral {
  id: string;
  provider: Provider;
  category: CareerReferralCategory;
  created_at: string;
  updated_at: string;
}

export async function listCareerReferrals(): Promise<Paginated<CareerReferral>> {
  const response = await apiFetch("/immigrant-education/career-referrals/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Paginated<CareerReferral>;
}
