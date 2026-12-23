import { parseApiError, type ApiError } from "./errors";
import { currentLocale } from "@/i18n/runtime";

export type Role = "member" | "org_rep" | "case_staff" | "program_admin" | "super_admin";

export type AccountType = "single" | "family" | "group_affiliate";

export type AccountStatus = "submitted" | "pending" | "active" | "grace" | "inactive";

export interface MemberAccount {
  id: string;
  user: number;
  member_id: string;
  account_type: AccountType;
  status: AccountStatus;
  activated_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SponsorBasic {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
}

export interface Member {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  date_joined: string;
  account: MemberAccount | null;
  /** Present when this member is themselves a sponsored family member. */
  sponsorship: { id: string; sponsor: SponsorBasic } | null;
}

export interface RegisterPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  /**
   * YYYY-MM-DD. Required, and must be 18 or older. The backend also refuses a
   * future date or an implausible one. Write-only: no response sends it back
   * except the member's own /accounts/me/.
   */
  date_of_birth: string;
  /** Signing up accepts the Terms and Privacy Policy: the versions shown on the form (see acceptedVersions). */
  accepted_terms_version: string;
  accepted_privacy_version: string;
}

export interface RegisteredUser {
  email: string;
  first_name: string;
  last_name: string;
}

async function postToAuthRoute(path: string, body?: unknown): Promise<Response> {
  try {
    return await fetch(path, {
      method: "POST",
      headers: {
        "Accept-Language": currentLocale(),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw { kind: "network" } satisfies ApiError;
  }
}

/** Returns the access token; the refresh token is set as an httpOnly cookie server-side. */
export async function login(email: string, password: string): Promise<string> {
  const response = await postToAuthRoute("/api/auth/login", { email, password });
  if (!response.ok) {
    throw await parseApiError(response);
  }
  const data = (await response.json()) as { access: string };
  return data.access;
}

/** Registration doesn't return tokens — callers must chain a login() call after this succeeds. */
export async function register(payload: RegisterPayload): Promise<RegisteredUser> {
  const response = await postToAuthRoute("/api/auth/register", payload);
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as RegisteredUser;
}

export async function logout(): Promise<void> {
  await postToAuthRoute("/api/auth/logout");
}
