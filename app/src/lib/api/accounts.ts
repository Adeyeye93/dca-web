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
}

export async function fetchMe(): Promise<Me> {
  const response = await apiFetch("/accounts/me/");
  if (!response.ok) {
    throw await parseApiError(response);
  }
  return (await response.json()) as Me;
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
