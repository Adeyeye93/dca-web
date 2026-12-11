# Diaspora Care Alliance — Web

Two independent projects live in this repo:

- **`public-site/`** — the public marketing site (Home, About, Membership, program pages). Plain HTML/CSS/JS, no build step, deployed as static files. Not yet built.
- **`app/`** — the authenticated member/Sponsor/organization app (login, dashboard, family management, and later Ambassador/Admin portals). Next.js (App Router). See `app/README.md` for setup.

They deploy independently and share no tooling. `app/` is a Next.js project root — `git status`/`npm` commands for it should be run from inside `app/`, not the repo root.

Both talk to the same Django REST Framework backend (`dca-backend`, sibling repo) over its `/api/v1/` JWT API.
