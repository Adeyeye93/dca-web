import { NextResponse } from "next/server";
import { djangoFetch, readJsonSafe } from "@/lib/api/djangoServerClient";
import { getRefreshCookie, setRefreshCookie, clearRefreshCookie } from "@/lib/api/authCookie";

// No request body: this route relies entirely on the httpOnly refresh cookie.
export async function POST(request: Request) {
  const refreshToken = await getRefreshCookie();

  if (!refreshToken) {
    return NextResponse.json({ detail: "No refresh token." }, { status: 401 });
  }

  let response: Response;
  try {
    response = await djangoFetch(
      "/auth/token/refresh/",
      { method: "POST", body: JSON.stringify({ refresh: refreshToken }) },
      request
    );
  } catch {
    // Django is unreachable. The token was never used, so keep the cookie.
    return NextResponse.json({ detail: "Service unavailable." }, { status: 503 });
  }
  const data = (await readJsonSafe(response)) as { access?: string; refresh?: string };

  if (!response.ok || !data.access || !data.refresh) {
    // Only a rejected token (expired, blacklisted, malformed) ends the
    // session. A throttled (429) or failed (5xx) call leaves the token unused
    // and still valid, so dropping it would sign the member out for nothing.
    // A 2xx without tokens means Django did rotate it, so that one goes too.
    if (response.ok || response.status === 400 || response.status === 401) {
      await clearRefreshCookie();
    }
    return NextResponse.json(data, { status: response.ok ? 502 : response.status });
  }

  // Rotation is on server-side: the old refresh token is blacklisted the instant
  // this call succeeds, so the new one MUST replace the cookie or the next
  // refresh will fail.
  await setRefreshCookie(data.refresh);

  return NextResponse.json({ access: data.access }, { status: 200 });
}
