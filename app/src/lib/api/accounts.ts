import { apiFetch } from "./browserClient";
import { parseApiError } from "./errors";
import type { Member } from "./auth";

/**
 * The member's own profile. /accounts/me/ is the only user response that
 * carries date_of_birth. Every other place a Member appears (dashboard,
 * family lists, sponsor info) leaves it out on purpose, so keep it on this
 * type and off Member. Don't show it anywhere except the member's own
 * account screens.
 */
export interface Me extends Member {
  /** YYYY-MM-DD, or null for a login created before the 18+ rule. It can be set once, then only DCA staff can change it. */
  date_of_birth: string | null;
  /**
   * True until this person has accepted the current Terms and Privacy
   * Policy: a member a sponsor created, before they first accept, or anyone
   * after either document changes. The signed-in area asks them to accept
   * before showing anything else. The backend doesn't enforce it, so that
   * screen is the only thing that does.
   */
  policy_acceptance_required: boolean;
}

export async function fetchMe(): Promise<Me> {
  const response = await apiFetch("/accounts/me/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Me;
}

/** The current Terms and Privacy Policy: each one's version, and a link to that version's document. */
export interface LegalVersions {
  terms_version: string;
  privacy_version: string;
  terms_url: string;
  privacy_url: string;
}

/** Public: anyone can read the current versions, signed in or not. */
export async function fetchLegalVersions(): Promise<LegalVersions> {
  const response = await apiFetch("/accounts/legal-versions/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as LegalVersions;
}

/**
 * What a person accepts: the exact versions they were shown. If either
 * document has changed since, the backend refuses with a field error on
 * accepted_terms_version or accepted_privacy_version, rather than recording
 * an acceptance of a version they never saw.
 */
export function acceptedVersions(policies: LegalVersions) {
  return {
    accepted_terms_version: policies.terms_version,
    accepted_privacy_version: policies.privacy_version,
  };
}

/** Records the signed-in person's acceptance of the versions they were shown. */
export async function acceptPolicies(policies: LegalVersions): Promise<void> {
  const response = await apiFetch("/accounts/me/accept-policies/", {
    method: "POST",
    body: JSON.stringify(acceptedVersions(policies)),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
}

/**
 * One-time only. It works when date_of_birth is still null (older logins).
 * After that, the backend refuses any different value with "Your date of
 * birth is already set. Contact DCA to correct it." It must also be 18+.
 */
export async function setMyDateOfBirth(dateOfBirth: string): Promise<Me> {
  const response = await apiFetch("/accounts/me/", {
    method: "PATCH",
    body: JSON.stringify({ date_of_birth: dateOfBirth }),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Me;
}

/**
 * On success, the backend blacklists every outstanding refresh token for
 * this user — including the current session's — but leaves the current
 * access token valid until it naturally expires. Callers MUST proactively
 * log out right after this resolves (don't just show a success message and
 * carry on) or the member gets silently logged out later with no visible
 * cause the next time a refresh is attempted.
 */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const response = await apiFetch("/accounts/me/change-password/", {
    method: "POST",
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
  if (!response.ok) {
    throw await parseApiError(response);
  }
}
