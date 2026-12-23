# Diaspora Care Alliance — web app

The signed-in web app for members, sponsors and organizations: sign-in,
registration, the dashboard, family management, education and the
organization invite pages. It runs on Next.js (App Router), React 19,
Tailwind CSS v4 and TypeScript, and talks to the Django REST API in
`dca-backend`.

## Running it locally

You need Node.js 22 and the backend running on `http://127.0.0.1:8000`.

```bash
cp .env.example .env.local   # the defaults point at a local backend
npm install
npm run dev                  # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (standalone server in `.next/standalone`) |
| `npm run start` | Serve the production build locally |
| `npm run lint` | ESLint |

## Settings

| Variable | Used by | When it's read |
| --- | --- | --- |
| `NEXT_PUBLIC_DJANGO_API_BASE_URL` | The browser, for direct API calls | At build time: it's written into the JavaScript |
| `DJANGO_API_BASE_URL` | The server's `/api/auth/*` routes (sign-in, registration, refresh, sign-out) | When the server runs |

The refresh token never reaches browser JavaScript. The server's auth routes
keep it in an httpOnly cookie (`dca_refresh`), which is `Secure` in production,
so a production deployment must be served over HTTPS.

## Languages

English, French, Spanish and Arabic, using
[next-intl](https://next-intl.dev):

- English addresses have no prefix (`/dashboard`); the others do
  (`/fr/dashboard`, `/es/…`, `/ar/…`).
- The text lives in `messages/{en,fr,es,ar}.json`. Every file must have the
  same keys.
- Arabic is right to left. Use logical CSS properties and Tailwind classes
  (`ms-*`, `ps-*`, `start-*`, `text-start`) rather than left and right ones.
  Wrap text that comes from users or the server in `<bdi>` or `dir="auto"`.
- The French, Spanish and Arabic text is a draft and needs review by native
  speakers.

## Layout

| Path | What's there |
| --- | --- |
| `src/app/[locale]/` | Pages, one folder per route |
| `src/app/api/` | Server routes: auth, and `/api/health` for uptime checks |
| `src/components/` | Shared UI |
| `src/lib/api/` | API clients: browser to Django, and server to Django |
| `src/i18n/` | Language routing and loading |
| `src/proxy.ts` | Sends visitors to their language (Next.js 16's name for middleware) |
| `messages/` | Translations |

## Deploying

See [DEPLOY.md](DEPLOY.md): a Docker container behind nginx with HTTPS from
Let's Encrypt, plus a version without Docker.
