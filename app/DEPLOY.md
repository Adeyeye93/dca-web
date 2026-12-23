# Deploying the web app to a VPS

The app runs as one Docker container: Next.js's standalone Node server. It
listens only on the VPS's loopback address. nginx on the VPS terminates HTTPS
(a free Let's Encrypt certificate via certbot) and proxies visitors to it.

```
visitor ──HTTPS──▶ nginx (:443) ──▶ web container (127.0.0.1:3000) ──HTTPS──▶ Django API
   └──────────────── HTTPS, from the browser ──────────────────────────────▶ Django API
```

The Django API is deployed separately by the backend team. The browser calls
it directly for most data. The web server calls it for sign-in,
registration, session refresh and sign-out.

## What you need first

- An Ubuntu 22.04 or 24.04 VPS with at least 2 GB of RAM. The build is the
  memory-hungry step; on a 1 GB VPS, add 2 GB of swap first.
- DNS `A` records (and `AAAA` for IPv6) pointing `diasporacarealliance.com`
  and `www.diasporacarealliance.com` at the VPS.
- From the backend team:
  - the API's public URL, ending in `/api/v1`
    (`https://api.diasporacarealliance.com/api/v1`);
  - confirmation that `https://diasporacarealliance.com` is in their
    `CORS_ALLOWED_ORIGINS`.
- Installed on the VPS:
  - Docker Engine with the Compose plugin: https://docs.docker.com/engine/install/ubuntu/
  - nginx and certbot: `sudo apt install nginx certbot python3-certbot-nginx`

## First deploy

1. **Get the code.** The repository is private, so use a deploy key or a
   personal access token.

   ```bash
   sudo mkdir -p /opt/dca-web && sudo chown "$USER" /opt/dca-web
   git clone git@github.com:Adeyeye93/dca-web.git /opt/dca-web
   cd /opt/dca-web/app
   ```

2. **Settings.** Copy the template and fill in the API URL from the backend team.

   ```bash
   cp .env.production.example .env
   nano .env
   ```

3. **Build and start.** The build takes a few minutes.

   ```bash
   docker compose up -d --build
   docker compose ps                          # STATUS should become "healthy"
   curl -s http://127.0.0.1:3000/api/health   # {"status":"ok"}
   ```

4. **nginx.** Enable the site and reload.

   ```bash
   sudo cp deploy/nginx/dca-web.conf /etc/nginx/sites-available/dca-web
   sudo ln -s /etc/nginx/sites-available/dca-web /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```

5. **HTTPS.** certbot gets the certificate, adds the HTTPS server block and
   redirects HTTP to HTTPS. It also sets up automatic renewal.

   ```bash
   sudo certbot --nginx -d diasporacarealliance.com -d www.diasporacarealliance.com --redirect --hsts
   ```

6. **One address.** Send `www` visitors to the bare domain. The API only
   accepts browser calls from `https://diasporacarealliance.com`, so on
   `www` the site can't load the Terms, sign people in or show their data.
   Sign-in cookies also belong to one address. In
   `/etc/nginx/sites-available/dca-web`, find the server block certbot gave
   `listen 443 ssl`, and add this as its first line inside the braces:

   ```nginx
   if ($host = www.diasporacarealliance.com) {
       return 301 https://diasporacarealliance.com$request_uri;
   }
   ```

   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   curl -sI https://www.diasporacarealliance.com/register | grep -i '^location'
   # location: https://diasporacarealliance.com/register
   ```

7. **Firewall.** If ufw is enabled, allow only SSH and web traffic. The
   container's port is bound to 127.0.0.1, so it isn't reachable from outside.

   ```bash
   sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable
   ```

## Check it works

- `https://diasporacarealliance.com` shows the landing page. `/fr`, `/es`, `/pt` and
  `/ar` show French, Spanish, Portuguese and Arabic, and Arabic reads right to left.
- Sign in, then reload the page. You should still be signed in. If you're
  signed out, see Troubleshooting below.
- `curl -sI https://diasporacarealliance.com` shows `strict-transport-security`,
  `x-content-type-options: nosniff` and `x-frame-options: DENY`, and no
  `x-powered-by` header.

## Updating

```bash
cd /opt/dca-web/app
git pull
docker tag dca-web:latest dca-web:previous   # keep the running version for rollback
docker compose up -d --build
docker compose ps                            # wait for "healthy"
```

The site is unavailable for a few seconds while the new container starts.

**Rollback:** put the previous image back and restart without building.

```bash
docker tag dca-web:previous dca-web:latest
docker compose up -d --no-build
```

## Changing settings

- `DJANGO_API_BASE_URL` is read when the server starts:
  `docker compose up -d` applies a change.
- `NEXT_PUBLIC_DJANGO_API_BASE_URL` is written into the browser JavaScript
  during the build: `docker compose up -d --build` applies a change.

## Logs

```bash
docker compose logs -f web            # the app (rotated: 5 × 10 MB)
sudo tail -f /var/log/nginx/error.log
```

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Signed out after every reload | The site isn't on HTTPS (the session cookie is `Secure`), or `DJANGO_API_BASE_URL` is wrong. Check `docker compose logs web`. |
| "Failed to fetch" or CORS errors in the browser console | The API doesn't list the app's origin in `CORS_ALLOWED_ORIGINS`. |
| "Too many requests" when signing in, for everyone at once | The API is counting all sign-ins as coming from the web server. The backend team needs to trust the `X-Forwarded-For` header the web server sends. |
| nginx shows 502 Bad Gateway | The container isn't running or is still starting: `docker compose ps`. |
| The build is killed partway through | The VPS ran out of memory. Add swap. |

## Without Docker

Install Node.js 22, then build:

```bash
cd /opt/dca-web/app
npm ci
NEXT_PUBLIC_DJANGO_API_BASE_URL=https://api.diasporacarealliance.com/api/v1 npm run build
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
```

Run `.next/standalone/server.js` under systemd, in
`/etc/systemd/system/dca-web.service`:

```ini
[Unit]
Description=DCA web app
After=network.target

[Service]
# The user that owns /opt/dca-web (the server writes a cache under .next/).
User=deploy
WorkingDirectory=/opt/dca-web/app/.next/standalone
# localhost, not 127.0.0.1: with 127.0.0.1, English pages redirect forever.
Environment=NODE_ENV=production HOSTNAME=localhost PORT=3000
Environment=DJANGO_API_BASE_URL=https://api.diasporacarealliance.com/api/v1
ExecStart=/usr/bin/node server.js
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now dca-web
```

The nginx and certbot steps are the same as above. To update: `git pull`,
then repeat the build and the two `cp` lines, then
`sudo systemctl restart dca-web`.
