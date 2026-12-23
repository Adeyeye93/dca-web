/**
 * In development the browser calls the Django API through the dev server, at
 * this path, rather than directly. The live API only accepts browser calls
 * from the live site's address, so a direct call from localhost is blocked.
 * next.config.ts forwards these requests to DJANGO_API_BASE_URL. Production
 * builds call the API directly, and this path doesn't exist there.
 */
export const DEV_API_PROXY_PATH = "/api/django";
