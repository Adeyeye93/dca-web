import "server-only";
import { serverEnv } from "@/lib/config/serverEnv";

/**
 * Server-to-server calls to Django, used only inside Next.js Route Handlers.
 * Pass the incoming request as `from` to forward the member's language.
 */
export async function djangoFetch(path: string, init: RequestInit = {}, from?: Request): Promise<Response> {
  const headers = new Headers(init.headers);
  const language = from?.headers.get("Accept-Language");
  if (language && !headers.has("Accept-Language")) {
    headers.set("Accept-Language", language);
  }
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${serverEnv.djangoApiBaseUrl}${path}`, { ...init, headers });
}

/** Django's error bodies are always JSON, but guard against a non-JSON 5xx (e.g. an HTML debug page). */
export async function readJsonSafe(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return { detail: "Unexpected response from the backend." };
  }
}
