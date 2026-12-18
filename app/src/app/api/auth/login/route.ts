import { NextResponse } from "next/server";
import { djangoFetch, readJsonSafe } from "@/lib/api/djangoServerClient";
import { setRefreshCookie } from "@/lib/api/authCookie";

export async function POST(request: Request) {
  const body = await request.json();

  const response = await djangoFetch("/auth/token/", {
    method: "POST",
    body: JSON.stringify(body),
  }, request);
  const data = (await readJsonSafe(response)) as { access?: string; refresh?: string };

  if (!response.ok || !data.access || !data.refresh) {
    return NextResponse.json(data, { status: response.ok ? 502 : response.status });
  }

  await setRefreshCookie(data.refresh);

  return NextResponse.json({ access: data.access }, { status: 200 });
}
