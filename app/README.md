# Diaspora Care Alliance — web app

The signed-in web app for members, sponsors and organizations: sign-in,
registration, the dashboard, family management, education and the
organization invite pages. It runs on Next.js (App Router), React 19,
Tailwind CSS v4 and TypeScript, and talks to the Django REST API in
`dca-backend`.

## Running it locally

You need Node.js 22, and an API to talk to: either the backend running on
`http://127.0.0.1:8000`, or the live one at
`https://api.diasporacarealliance.com/api/v1`.

```bash
cp .env.example .env.local   # the defaults point at a local backend
npm install
npm run dev                  # http://localhost:3000
```

To use the live API, set both variables in `.env.local` to its address and
restart `npm run dev`. Anything you do then is real: an account you
register is a real account.

In development the browser doesn't call the API directly. It calls the dev
server at `/api/django/…`, which forwards to `DJANGO_API_BASE_URL`. That's
because the live API only accepts browser calls from the live site, not
from localhost. Production builds call the API directly.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (standalone server in `.next/standalone`) |
| `npm run start` | Serve the production build locally |
| `npm run lint` | ESLint |

## Settings

| Variable | Used by | When it's read |
| --- | --- | --- |
| `NEXT_PUBLIC_DJANGO_API_BASE_URL` | The browser, for direct API calls (production builds) | At build time: it's written into the JavaScript |
| `DJANGO_API_BASE_URL` | The server's `/api/auth/*` routes (sign-in, registration, refresh, sign-out), and the dev server's API proxy | When the server runs |

The refresh token never reaches browser JavaScript. The server's auth routes
keep it in an httpOnly cookie (`dca_refresh`), which is `Secure` in production,
so a production deployment must be served over HTTPS.

## Languages

English, French, Spanish, Brazilian Portuguese and Arabic, using
[next-intl](https://next-intl.dev):

- English addresses have no prefix (`/dashboard`); the others do
  (`/fr/dashboard`, `/es/…`, `/pt/…`, `/ar/…`).
- The text lives in `messages/{en,fr,es,pt,ar}.json`. Every file must have the
  same keys.
- Arabic is right to left. Use logical CSS properties and Tailwind classes
  (`ms-*`, `ps-*`, `start-*`, `text-start`) rather than left and right ones.
  Wrap text that comes from users or the server in `<bdi>` or `dir="auto"`.
- The French, Spanish, Portuguese and Arabic text is a draft and needs review
  by native speakers.
- In Portuguese, CLDR counts 0 as singular ("0 pessoa"). Plural messages in
  `pt.json` give 0 its own `=0` case so it reads "0 pessoas".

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
