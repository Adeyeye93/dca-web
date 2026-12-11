import { apiFetch } from "./browserClient";
import { parseApiError } from "./errors";
import type { Member } from "./auth";
import type { RepatriationStatus } from "./repatriation";
import type { HumanitarianCaseStatus } from "./humanitarian";

export interface DashboardOrganization {
  id: string;
  name: string;
  status: "pending" | "approved" | "rejected";
  is_authorized_representative: boolean;
}

export interface DashboardHumanitarianRequest {
  id: string;
  status: HumanitarianCaseStatus;
  eligibility_category: string;
  summary: string;
  created_at: string;
}

export interface DashboardRepatriationRequest {
  id: string;
  status: RepatriationStatus;
  destination_country: string;
  created_at: string;
}

export interface DashboardNotification {
  id: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface DashboardResponse {
  member: Member;
  organizations: DashboardOrganization[];
  humanitarian_requests: {
    open_count: number;
    recent: DashboardHumanitarianRequest[];
  };
  repatriation_requests: {
    open_count: number;
    recent: DashboardRepatriationRequest[];
  };
  advocacy_notifications: {
    unread_count: number;
    recent: DashboardNotification[];
  };
  notifications: {
    unread_count: number;
    recent: DashboardNotification[];
  };
}

export async function getDashboard(): Promise<DashboardResponse> {
  const response = await apiFetch("/dashboard/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as DashboardResponse;
}
