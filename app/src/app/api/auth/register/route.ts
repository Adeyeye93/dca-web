import { NextResponse } from "next/server";
import { djangoFetch, readJsonSafe } from "@/lib/api/djangoServerClient";

export async function POST(request: Request) {
  const body = await request.json();

  const response = await djangoFetch("/accounts/register/", {
    method: "POST",
    body: JSON.stringify(body),
  }, request);
  const data = await readJsonSafe(response);

  return NextResponse.json(data, { status: response.status });
}
