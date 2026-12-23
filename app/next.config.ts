import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { DEV_API_PROXY_PATH } from "./src/lib/config/devApiProxy";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Builds a self-contained server (.next/standalone/server.js) with only the
  // node_modules it needs. The Docker image runs it; see DEPLOY.md.
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // No one should frame the sign-in or account pages.
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async rewrites() {
    // Development only: the browser's API calls go through the dev server,
    // because the API refuses browser calls from localhost (see
    // devApiProxy.ts). Every Django endpoint ends in a slash, and Next.js
    // strips trailing slashes before this runs, so it's added back here.
    const target = process.env.DJANGO_API_BASE_URL;
    if (process.env.NODE_ENV !== "development" || !target) return [];
    return [{ source: `${DEV_API_PROXY_PATH}/:path*`, destination: `${target}/:path*/` }];
  },
};

export default withNextIntl(nextConfig);
