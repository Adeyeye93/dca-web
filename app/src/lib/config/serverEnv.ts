import "server-only";

function requireEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const serverEnv = {
  djangoApiBaseUrl: requireEnv("DJANGO_API_BASE_URL", process.env.DJANGO_API_BASE_URL),
};
