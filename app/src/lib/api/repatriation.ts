import { apiFetch, uploadFile } from "./browserClient";
import { parseApiError } from "./errors";
import type { Paginated } from "./types";

export type RepatriationStatus =
  | "requested"
  | "under_review"
  | "approved"
  | "in_progress"
  | "completed"
  | "declined";

export type RepatriationReason = "medical" | "bereavement" | "humanitarian" | "other";

export const REPATRIATION_STATUS_LABELS: Record<RepatriationStatus, string> = {
  requested: "Requested",
  under_review: "Under review",
  approved: "Approved",
  in_progress: "In progress",
  completed: "Completed",
  declined: "Declined",
};

export const REPATRIATION_REASON_LABELS: Record<RepatriationReason, string> = {
  medical: "Medical",
  bereavement: "Bereavement",
  humanitarian: "Humanitarian",
  other: "Other",
};

export interface RepatriationRequestItem {
  id: string;
  member: number;
  status: RepatriationStatus;
  destination_country: string;
  reason: RepatriationReason;
  reason_detail: string;
  travel_target_date: string | null;
  assigned_staff: number | null;
  // Present for staff, absent (key missing entirely) for members.
  decision_notes?: string;
  created_at: string;
  updated_at: string;
}

export async function listRepatriationRequests(): Promise<Paginated<RepatriationRequestItem>> {
  const response = await apiFetch("/repatriation/requests/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Paginated<RepatriationRequestItem>;
}

export async function getRepatriationRequest(id: string): Promise<RepatriationRequestItem> {
  const response = await apiFetch(`/repatriation/requests/${encodeURIComponent(id)}/`);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as RepatriationRequestItem;
}

export interface CreateRepatriationRequestPayload {
  destination_country: string;
  reason: RepatriationReason;
  // Required by the backend only when reason === "other"; validated server-side.
  reason_detail?: string;
  travel_target_date?: string;
}

export async function createRepatriationRequest(
  payload: CreateRepatriationRequestPayload
): Promise<RepatriationRequestItem> {
  const response = await apiFetch("/repatriation/requests/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as RepatriationRequestItem;
}

export type RepatriationDocumentType = "passport" | "id" | "medical_report" | "other";

export const REPATRIATION_DOCUMENT_TYPE_OPTIONS: { value: RepatriationDocumentType; label: string }[] = [
  { value: "passport", label: "Passport" },
  { value: "id", label: "ID" },
  { value: "medical_report", label: "Medical report" },
  { value: "other", label: "Other" },
];

export interface RepatriationDocumentItem {
  id: string;
  request: string;
  document_type: RepatriationDocumentType;
  file: string;
  uploaded_by: number;
  created_at: string;
}

export async function listRepatriationDocuments(
  requestId: string
): Promise<RepatriationDocumentItem[]> {
  const response = await apiFetch(
    `/repatriation/requests/${encodeURIComponent(requestId)}/documents/`
  );
  if (!response.ok) {
    throw await parseApiError(response);
  }
  const data = (await response.json()) as Paginated<RepatriationDocumentItem>;
  return data.results;
}

export async function uploadRepatriationDocument(
  requestId: string,
  documentType: RepatriationDocumentType,
  file: File,
  onProgress?: (percent: number) => void
): Promise<RepatriationDocumentItem> {
  const formData = new FormData();
  formData.append("document_type", documentType);
  formData.append("file", file);

  const response = await uploadFile(
    `/repatriation/requests/${encodeURIComponent(requestId)}/documents/`,
    formData,
    onProgress
  );
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as RepatriationDocumentItem;
}
