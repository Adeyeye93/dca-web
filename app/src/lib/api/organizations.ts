import { apiFetch } from "./browserClient";
import { parseApiError, type ApiError } from "./errors";

export type OrganizationType =
  | "diaspora_association"
  | "cultural_organization"
  | "church_faith_community"
  | "alumni_association"
  | "professional_organization"
  | "nonprofit_organization"
  | "community_group"
  | "other";

export interface OrganizationPreview {
  name: string;
  org_type: OrganizationType;
  description: string;
}

export type MembershipStatus = "invited" | "active" | "removed";

export interface OrganizationMembership {
  id: string;
  organization: string;
  user: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
  };
  status: MembershipStatus;
  can_manage_account: boolean;
  can_invite_members: boolean;
  can_access_resources: boolean;
  can_receive_communications: boolean;
  is_authorized_representative: boolean;
  invited_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MyMembership {
  status: MembershipStatus;
  can_manage_account: boolean;
  can_invite_members: boolean;
  can_access_resources: boolean;
  can_receive_communications: boolean;
  is_authorized_representative: boolean;
}

export interface OrganizationDetail {
  id: string;
  name: string;
  org_type: OrganizationType;
  org_type_other_description: string;
  description: string;
  contact_email: string;
  contact_phone: string;
  website: string;
  status: "pending" | "approved" | "rejected";
  affiliate_code: string;
  submitted_by: number | null;
  reviewed_by: number | null;
  reviewed_at: string | null;
  rejection_reason: string;
  my_membership: MyMembership | null;
  created_at: string;
  updated_at: string;
}

export interface RosterStatusCounts {
  organization_id: string;
  pending: number;
  active: number;
  grace: number;
  inactive: number;
}

/**
 * Mirrors the backend's own CanManageOrgAccount | CanInviteOrgMembers gate
 * exactly: an ACTIVE membership (not "invited") with at least one of the two
 * capability flags. Don't use the dashboard's `is_authorized_representative`
 * for this — that list isn't filtered to active-only membership status.
 */
export function canManageOrg(membership: MyMembership | null): boolean {
  return (
    membership !== null &&
    membership.status === "active" &&
    (membership.can_manage_account || membership.can_invite_members)
  );
}

export type AffiliatePreviewResult =
  | { kind: "found"; organization: OrganizationPreview }
  | { kind: "not_found" }
  | { kind: "not_approved" }
  | { kind: "error"; error: ApiError };

/**
 * Public, unauthenticated lookup. Gated by the same "org must be approved"
 * check as enroll, by design (per backend), so a preview never promises a
 * join that would then fail — "not_approved" is a distinct state from
 * "not_found" and should be messaged differently to the visitor.
 */
export async function getAffiliatePreview(
  code: string
): Promise<AffiliatePreviewResult> {
  const response = await apiFetch(
    `/organizations/affiliate/${encodeURIComponent(code)}/preview/`
  );

  if (response.status === 404) {
    return { kind: "not_found" };
  }
  if (response.status === 400) {
    return { kind: "not_approved" };
  }
  if (!response.ok) {
    return { kind: "error", error: await parseApiError(response) };
  }

  const organization = (await response.json()) as OrganizationPreview;
  return { kind: "found", organization };
}

/**
 * Authenticated-only call: joins the org for the current session's user.
 * The endpoint also supports an anonymous register+join branch, but this
 * app always routes new users through the existing register/login flow
 * first and calls this afterward, so only the authenticated branch is used.
 */
export async function enrollInOrganization(
  code: string
): Promise<OrganizationMembership> {
  const response = await apiFetch(
    `/organizations/affiliate/${encodeURIComponent(code)}/enroll/`,
    {
      method: "POST",
      body: JSON.stringify({}),
    }
  );
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as OrganizationMembership;
}

export async function getOrganization(id: string): Promise<OrganizationDetail> {
  const response = await apiFetch(`/organizations/${encodeURIComponent(id)}/`);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as OrganizationDetail;
}

/** Gated server-side by CanManageOrgAccount | CanInviteOrgMembers — 403s otherwise. */
export async function getRosterStatusCounts(id: string): Promise<RosterStatusCounts> {
  const response = await apiFetch(`/organizations/${encodeURIComponent(id)}/roster/status-counts/`);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as RosterStatusCounts;
}

export function formatOrganizationType(type: OrganizationType): string {
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
