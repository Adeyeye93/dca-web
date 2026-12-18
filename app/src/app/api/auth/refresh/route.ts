import { NextResponse } from "next/server";
import { djangoFetch, readJsonSafe } from "@/lib/api/djangoServerClient";
import { getRefreshCookie, setRefreshCookie, clearRefreshCookie } from "@/lib/api/authCookie";

// No request body: this route relies entirely on the httpOnly refresh cookie.
export async function POST(request: Request) {
  const refreshToken = await getRefreshCookie();

  if (!refreshToken) {
    return NextResponse.json({ detail: "No refresh token." }, { status: 401 });
  }

  const response = await djangoFetch("/auth/token/refresh/", {
    method: "POST",
    body: JSON.stringify({ refresh: refreshToken }),
  }, request);
  const data = (await readJsonSafe(response)) as { access?: string; refresh?: string };

  if (!response.ok || !data.access || !data.refresh) {
    // Refresh token is expired/blacklisted (or backend hiccup) — drop the cookie either way.
    await clearRefreshCookie();
    return NextResponse.json(data, { status: response.ok ? 502 : response.status });
  }

  // Rotation is on server-side: the old refresh token is blacklisted the instant
  // this call succeeds, so the new one MUST replace the cookie or the next
  // refresh will fail.
  await setRefreshCookie(data.refresh);

  return NextResponse.json({ access: data.access }, { status: 200 });
}
