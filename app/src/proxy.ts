import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * Sends each visitor to their language: an explicit /fr/... address wins,
 * then the language they last chose (a cookie), then their browser's
 * preference. English addresses have no prefix.
 */
export default createMiddleware(routing);

export const config = {
  // Everything except the auth API routes, Next's own files, and files with
  // an extension (fonts, images, the favicon).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
