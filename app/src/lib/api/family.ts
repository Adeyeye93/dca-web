import { apiFetch } from "./browserClient";
import { parseApiError } from "./errors";
import type { Paginated } from "./types";
import type { Member } from "./auth";

/**
 * One sponsored family member, from the sponsor's own point of view.
 * `sponsored_user` reuses the same shape /accounts/me/ returns (including
 * its own nested `account`, which can be null, and `sponsorship`, which for
 * a sponsored user reflects their own sponsor — not relevant here but part
 * of the shared type).
 */
export interface FamilySponsorship {
  id: string;
  sponsor: number;
  sponsored_user: Member;
  can_manage_account_info: boolean;
  can_upload_documents: boolean;
  can_make_payments: boolean;
  can_respond_to_verification: boolean;
  /** Server-computed: sponsored account status is pending or grace. Do not re-derive client-side. */
  action_required: boolean;
  created_at: string;
}

/**
 * Any member can call this — it is NOT gated to account_type === "family".
 * Adding a first family member is what upgrades the sponsor's own account
 * to "family" server-side, so this list (and an entry point to add someone)
 * should be shown to every member, not just existing family accounts.
 */
export async function listFamilyMembers(): Promise<FamilySponsorship[]> {
  const response = await apiFetch("/accounts/family/members/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  const data = (await response.json()) as Paginated<FamilySponsorship>;
  return data.results;
}

/**
 * A family member WITH a login. Adults 18+ only, per the revised Terms.
 * Children go in as Dependents instead (createDependent), with no login.
 */
export interface CreateFamilyMemberPayload {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  /**
   * YYYY-MM-DD. Required, and must be 18 or older. An under-18 date comes back
   * as a date_of_birth field error telling the sponsor to add them as a
   * dependent instead. Write-only: no family response ever sends it back.
   */
  date_of_birth: string;
  /** Must be true: the sponsor confirms this person is 18 or older. Anything else is a field error. */
  confirms_adult: boolean;
  can_manage_account_info?: boolean;
  can_upload_documents?: boolean;
  can_make_payments?: boolean;
  can_respond_to_verification?: boolean;
}

/** Creates a brand-new User + Account for the sponsored adult and links them to the caller. */
export async function createFamilyMember(
  payload: CreateFamilyMemberPayload
): Promise<FamilySponsorship> {
  const response = await apiFetch("/accounts/family/members/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as FamilySponsorship;
}

export interface SponsorMessage {
  id: string;
  sponsorship: string;
  sender: number;
  content: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

/**
 * Fetching a thread marks the other party's unread messages in it as read
 * (server-side side effect, not this function's doing — never call this
 * just to peek at a count; use getUnreadMessageCount for that instead).
 */
export async function listSponsorMessages(sponsorshipId: string): Promise<SponsorMessage[]> {
  const response = await apiFetch(
    `/accounts/family/sponsorships/${encodeURIComponent(sponsorshipId)}/messages/`
  );
  if (!response.ok) {
    throw await parseApiError(response);
  }
  const data = (await response.json()) as Paginated<SponsorMessage>;
  return data.results;
}

export async function sendSponsorMessage(
  sponsorshipId: string,
  content: string
): Promise<SponsorMessage> {
  const response = await apiFetch(
    `/accounts/family/sponsorships/${encodeURIComponent(sponsorshipId)}/messages/`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    }
  );
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as SponsorMessage;
}

export interface UnreadMessageCount {
  unread_count: number;
  by_sponsorship: { sponsorship_id: string; unread_count: number }[];
}

/** Side-effect-free — safe to call for a badge without marking anything read. */
export async function getUnreadMessageCount(): Promise<UnreadMessageCount> {
  const response = await apiFetch("/accounts/family/messages/unread-count/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as UnreadMessageCount;
}

/**
 * Seats on a Family plan: the sponsor plus adults with logins. Dependents
 * take no seat and have no limit. The backend enforces this at checkout from
 * the plan's own max_accounts. This copy is for display only, until the
 * checkout screens read the real plan.
 */
export const FAMILY_PLAN_SEATS = 6;

export type DependentRelationship = "child" | "grandchild" | "ward" | "other";

/** In the order the form offers them. Their names are in the Labels.dependentRelationship messages. */
export const DEPENDENT_RELATIONSHIPS: DependentRelationship[] = ["child", "grandchild", "ward", "other"];

/**
 * A child on the sponsor's family: no login, no email, no password, no
 * account status. Only the sponsor can see or change these. Staff use the
 * admin instead.
 */
export interface Dependent {
  id: string;
  /** From the same sequence as member accounts. */
  member_id: string;
  first_name: string;
  last_name: string;
  /**
   * YYYY-MM-DD. The sponsor's own dependent responses are the only place
   * besides /me that carry a date of birth. Show it only on the sponsor's
   * edit screen. Lists show an age instead. Never put it in a URL.
   */
  date_of_birth: string;
  relationship: DependentRelationship;
  /**
   * Server-computed: they've come of age since being added. They stay on the
   * family until the sponsor creates their login or removes them. Don't
   * re-derive this client-side.
   */
  turned_18: boolean;
  created_at: string;
  updated_at: string;
}

export interface DependentPayload {
  first_name: string;
  last_name: string;
  /** Must be under 18. An adult date comes back as a date_of_birth field error saying they need their own login. */
  date_of_birth: string;
  relationship: DependentRelationship;
}

function dependentPath(id: string): string {
  return `/accounts/family/dependents/${encodeURIComponent(id)}/`;
}

/**
 * Every current dependent, across every page. Dependents have no limit, so
 * this follows pagination instead of reading only the first page of 25.
 * Removed dependents are never listed.
 */
export async function listDependents(): Promise<Dependent[]> {
  const all: Dependent[] = [];
  for (let page = 1; ; page += 1) {
    const response = await apiFetch(`/accounts/family/dependents/?page=${page}`);
    if (!response.ok) {
      throw await parseApiError(response);
    }
    const data = (await response.json()) as Paginated<Dependent>;
    all.push(...data.results);
    if (!data.next) {
      return all;
    }
  }
}

/** 404s for anyone but the sponsor, and for a removed dependent. */
export async function getDependent(id: string): Promise<Dependent> {
  const response = await apiFetch(dependentPath(id));
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Dependent;
}

/** A sponsor's first dependent makes their account a Family account, same as a first adult member does. */
export async function createDependent(payload: DependentPayload): Promise<Dependent> {
  const response = await apiFetch("/accounts/family/dependents/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Dependent;
}

/**
 * Send only the fields that changed. A dependent who has turned 18 would
 * fail the under-18 check if their unchanged date of birth were sent back,
 * which would block a simple name fix.
 */
export async function updateDependent(
  id: string,
  changes: Partial<DependentPayload>
): Promise<Dependent> {
  const response = await apiFetch(dependentPath(id), {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Dependent;
}

/** Takes them off the family. The backend keeps the record (sets removed_at) and doesn't delete it. */
export async function removeDependent(id: string): Promise<void> {
  const response = await apiFetch(dependentPath(id), { method: "DELETE" });
  if (!response.ok) {
    throw await parseApiError(response);
  }
}
