import { env } from "@/lib/config/env";
import type { ApiError } from "./errors";
import { currentLocale } from "@/i18n/runtime";

/**
 * The access token lives in memory only (never localStorage) to limit XSS
 * exposure. The refresh token never reaches the browser at all — it's an
 * httpOnly cookie the Next.js /api/auth/* routes manage server-to-server.
 */
let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

let onSessionExpired: (() => void) | null = null;

export function registerSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler;
}

async function requestNewAccessToken(): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Accept-Language": currentLocale() },
    });
    if (!response.ok) {
      return null;
    }
    const data = (await response.json()) as { access: string };
    setAccessToken(data.access);
    return data.access;
  } catch {
    return null;
  }
}

// Module-scoped so every caller (the bootstrap silent-refresh on app load,
// and apiFetch's own 401 handler) shares one in-flight refresh instead of
// racing to rotate the same refresh token twice.
let refreshInFlight: Promise<string | null> | null = null;

function refreshAccessToken(): Promise<string | null> {
  refreshInFlight ??= requestNewAccessToken().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

/** Used on app load to silently mint an access token from the httpOnly refresh cookie. */
export function silentRefresh(): Promise<string | null> {
  return refreshAccessToken();
}

type FetchOptions = RequestInit & { _retry?: boolean };

/** Direct-to-Django calls for authenticated resources (not auth/refresh/logout — those go through /api/auth/*). */
export async function apiFetch(path: string, options: FetchOptions = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!headers.has("Accept-Language")) {
    headers.set("Accept-Language", currentLocale());
  }

  let response: Response;
  try {
    response = await fetch(`${env.djangoApiBaseUrl}${path}`, { ...options, headers });
  } catch {
    throw { kind: "network" } satisfies ApiError;
  }

  if (response.status !== 401 || options._retry) {
    return response;
  }

  const newAccessToken = await refreshAccessToken();

  if (!newAccessToken) {
    setAccessToken(null);
    onSessionExpired?.();
    return response;
  }

  return apiFetch(path, { ...options, _retry: true });
}

function xhrPost(
  url: string,
  formData: FormData,
  token: string | null,
  onProgress?: (percent: number) => void
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }
    xhr.setRequestHeader("Accept-Language", currentLocale());
    if (onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
    }
    xhr.onload = () => {
      resolve(new Response(xhr.response, { status: xhr.status, statusText: xhr.statusText }));
    };
    xhr.onerror = () => reject(new Error("network error"));
    xhr.send(formData);
  });
}

/**
 * Direct-to-Django multipart upload with real upload-progress reporting —
 * fetch has no progress events, so this uses XMLHttpRequest instead, wrapped
 * to return a normal Response so callers can keep using parseApiError.
 * Same one-shot 401-refresh-retry as apiFetch, no infinite loop.
 */
export async function uploadFile(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<Response> {
  const url = `${env.djangoApiBaseUrl}${path}`;

  let response: Response;
  try {
    response = await xhrPost(url, formData, accessToken, onProgress);
  } catch {
    throw { kind: "network" } satisfies ApiError;
  }

  if (response.status !== 401) {
    return response;
  }

  const newAccessToken = await refreshAccessToken();
  if (!newAccessToken) {
    setAccessToken(null);
    onSessionExpired?.();
    return response;
  }

  try {
    return await xhrPost(url, formData, newAccessToken, onProgress);
  } catch {
    throw { kind: "network" } satisfies ApiError;
  }
}
