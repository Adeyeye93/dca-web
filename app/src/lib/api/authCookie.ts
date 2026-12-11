import "server-only";
import { cookies } from "next/headers";

export const REFRESH_COOKIE_NAME = "dca_refresh";

// Matches the backend's JWT_REFRESH_TOKEN_LIFETIME_DAYS (7 days).
const REFRESH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export async function setRefreshCookie(value: string): Promise<void> {
  const store = await cookies();
  store.set(REFRESH_COOKIE_NAME, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
  });
}

export async function clearRefreshCookie(): Promise<void> {
  const store = await cookies();
  store.delete(REFRESH_COOKIE_NAME);
}

export async function getRefreshCookie(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE_NAME)?.value;
}
