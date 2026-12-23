import { NextResponse } from "next/server";
import { djangoFetch } from "@/lib/api/djangoServerClient";
import { getRefreshCookie, clearRefreshCookie } from "@/lib/api/authCookie";

export async function POST(request: Request) {
  const refreshToken = await getRefreshCookie();

  if (refreshToken) {
    try {
      // Best-effort server-side revoke; logout must succeed locally even if this fails.
      await djangoFetch(
        "/auth/token/blacklist/",
        { method: "POST", body: JSON.stringify({ refresh: refreshToken }) },
        request
      );
    } catch {
      // Ignored — the cookie is cleared below regardless.
    }
  }

  await clearRefreshCookie();

  return NextResponse.json({}, { status: 200 });
}
