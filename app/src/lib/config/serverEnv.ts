import "server-only";

/**
 * Where this server reaches Django for sign-in, sign-up and token refresh.
 * Read when a request needs it rather than when the module loads: the build
 * loads these modules without the runtime environment, and one image can run
 * against any backend.
 */
export function djangoApiBaseUrl(): string {
  const value = process.env.DJANGO_API_BASE_URL;
  if (!value) {
    throw new Error("Missing required environment variable: DJANGO_API_BASE_URL");
  }
  return value;
}
