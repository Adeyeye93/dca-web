import { apiFetch, uploadFile } from "./browserClient";
import { parseApiError } from "./errors";
import type { Paginated } from "./types";

export type ConciergeStatus =
  | "submitted"
  | "under_review"
  | "arrangements_in_progress"
  | "completed"
  | "unable_to_assist";

export type RelationshipToMember =
  | "spouse"
  | "parent"
  | "child"
  | "sibling"
  | "grandparent"
  | "other_relative"
  | "other";

// "unable_to_assist" is deliberately soft, non-clinical language — this
// module deals with death and grief. Never relabel it "Declined"/"Rejected"
// anywhere in the UI (explicit backend instruction; mirrored from mobile's
// src/api/concierge.ts, which carries the same rule).
export const CONCIERGE_STATUS_LABELS: Record<ConciergeStatus, string> = {
  submitted: "Submitted",
  under_review: "In review",
  arrangements_in_progress: "Arrangements in progress",
  completed: "Completed",
  unable_to_assist: "Unable to assist",
};

export const RELATIONSHIP_LABELS: Record<RelationshipToMember, string> = {
  spouse: "Spouse",
  parent: "Parent",
  child: "Child",
  sibling: "Sibling",
  grandparent: "Grandparent",
  other_relative: "Other relative",
  other: "Other",
};

export interface ConciergeRequestItem {
  id: string;
  member: number;
  deceased_name: string;
  date_of_death: string;
  relationship_to_member: RelationshipToMember;
  relationship_other_description: string;
  status: ConciergeStatus;
  assigned_staff: number | null;
  // Present for staff, absent (key missing entirely) for members.
  decision_notes?: string;
  created_at: string;
  updated_at: string;
}

export async function listConciergeRequests(): Promise<Paginated<ConciergeRequestItem>> {
  const response = await apiFetch("/concierge/requests/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Paginated<ConciergeRequestItem>;
}

export async function getConciergeRequest(id: string): Promise<ConciergeRequestItem> {
  const response = await apiFetch(`/concierge/requests/${encodeURIComponent(id)}/`);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as ConciergeRequestItem;
}

export interface CreateConciergeRequestPayload {
  deceased_name: string;
  date_of_death: string;
  relationship_to_member: RelationshipToMember;
  // Required by the backend only when relationship_to_member === "other"; validated server-side.
  relationship_other_description?: string;
}

export async function createConciergeRequest(
  payload: CreateConciergeRequestPayload
): Promise<ConciergeRequestItem> {
  const response = await apiFetch("/concierge/requests/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as ConciergeRequestItem;
}

export type ConciergeServiceType =
  | "funeral_bereavement_coordination"
  | "mortuary_arrangements"
  | "documentation"
  | "transportation_of_remains"
  | "other";

export type ConciergeServiceStatus = "pending" | "in_progress" | "completed";

export const CONCIERGE_SERVICE_TYPE_LABELS: Record<ConciergeServiceType, string> = {
  funeral_bereavement_coordination: "Funeral & bereavement coordination",
  mortuary_arrangements: "Mortuary arrangements",
  documentation: "Documentation",
  transportation_of_remains: "Transportation of remains",
  other: "Other",
};

export const CONCIERGE_SERVICE_STATUS_LABELS: Record<ConciergeServiceStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

export interface ConciergeServiceItem {
  id: string;
  request: string;
  service_type: ConciergeServiceType;
  status: ConciergeServiceStatus;
  // Present for staff, absent for members.
  notes?: string;
  created_at: string;
  updated_at: string;
}

export async function listConciergeServices(requestId: string): Promise<ConciergeServiceItem[]> {
  const response = await apiFetch(`/concierge/requests/${encodeURIComponent(requestId)}/services/`);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  const data = (await response.json()) as Paginated<ConciergeServiceItem>;
  return data.results;
}

export type ConciergeDocumentType = "death_certificate" | "permit" | "identification" | "other";

export const CONCIERGE_DOCUMENT_TYPE_OPTIONS: { value: ConciergeDocumentType; label: string }[] = [
  { value: "death_certificate", label: "Death certificate" },
  { value: "permit", label: "Permit" },
  { value: "identification", label: "Identification" },
  { value: "other", label: "Other" },
];

export interface ConciergeDocumentItem {
  id: string;
  request: string;
  document_type: ConciergeDocumentType;
  file: string;
  uploaded_by: number;
  created_at: string;
}

export async function listConciergeDocuments(requestId: string): Promise<ConciergeDocumentItem[]> {
  const response = await apiFetch(`/concierge/requests/${encodeURIComponent(requestId)}/documents/`);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  const data = (await response.json()) as Paginated<ConciergeDocumentItem>;
  return data.results;
}

export async function uploadConciergeDocument(
  requestId: string,
  documentType: ConciergeDocumentType,
  file: File,
  onProgress?: (percent: number) => void
): Promise<ConciergeDocumentItem> {
  const formData = new FormData();
  formData.append("document_type", documentType);
  formData.append("file", file);

  const response = await uploadFile(
    `/concierge/requests/${encodeURIComponent(requestId)}/documents/`,
    formData,
    onProgress
  );
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as ConciergeDocumentItem;
}
