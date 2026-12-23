import "server-only";
import { djangoApiBaseUrl } from "@/lib/config/serverEnv";

/**
 * Server-to-server calls to Django, used only inside Next.js Route Handlers.
 * Pass the incoming request as `from` to forward the member's language and
 * address.
 */
export async function djangoFetch(path: string, init: RequestInit = {}, from?: Request): Promise<Response> {
  const headers = new Headers(init.headers);
  const language = from?.headers.get("Accept-Language");
  if (language && !headers.has("Accept-Language")) {
    headers.set("Accept-Language", language);
  }
  // Without this, every sign-in, sign-up and token refresh reaches Django
  // from this server's own address, and DRF's per-address throttle is shared
  // by every visitor at once. nginx sets X-Real-IP to the connecting address
  // (a visitor can't forge it, and this server only listens on loopback), so
  // it is passed on as the one entry of X-Forwarded-For.
  const visitorAddress = from?.headers.get("X-Real-IP");
  if (visitorAddress && !headers.has("X-Forwarded-For")) {
    headers.set("X-Forwarded-For", visitorAddress);
  }
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${djangoApiBaseUrl()}${path}`, { ...init, headers });
}

/** Django's error bodies are always JSON, but guard against a non-JSON 5xx (e.g. an HTML debug page). */
export async function readJsonSafe(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return { detail: "Unexpected response from the backend." };
  }
}
