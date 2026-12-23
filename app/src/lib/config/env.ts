import { DEV_API_PROXY_PATH } from "./devApiProxy";

function requireEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const djangoApiBaseUrl = requireEnv(
  "NEXT_PUBLIC_DJANGO_API_BASE_URL",
  process.env.NEXT_PUBLIC_DJANGO_API_BASE_URL
);

export const env = {
  // In development, through the dev server's proxy (see devApiProxy.ts).
  djangoApiBaseUrl: process.env.NODE_ENV === "development" ? DEV_API_PROXY_PATH : djangoApiBaseUrl,
  // File fields (e.g. uploaded documents) come back as paths relative to the
  // Django host root, not the /api/v1 prefix — this is what prefixes them.
  djangoOrigin: new URL(djangoApiBaseUrl).origin,
};
