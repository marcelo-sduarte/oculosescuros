# Óculos Escuros staging

Target: `guuhboss@192.168.1.60`, `/home/guuhboss/oculos-staging`.
App: Docker Compose (`compose.staging.yml`), Node 24.22.2, pnpm 11.24.0, production Next.js build, non-root runtime.
LAN URL: http://192.168.1.60:3800
Intended public URL: https://oculos.rscoder.com

Deployment verified 1 November 2026: production build and TypeScript passed on the target, all 23 tests passed in an isolated container with temporary test storage, migrations and demo seeding succeeded, Compose reports healthy, homepage/media return 200, and anonymous user reads and concert writes return 403. The first local backup was extracted into temporary storage and SQLite integrity returned `ok` (11 media, 8 concerts, 4 holds, 1 release, 3 videos, 0 users). App restart after the backup was verified; the host was not rebooted.

The Raspberry Pi has a valid Let's Encrypt certificate for this hostname, expiring 29 January 2027, with automatic renewal configured. Direct origin HTTPS returned 200. Cloudflare DNS is present and proxied. After the user confirmed Full (strict), the Cloudflare edge returned HTTP 200 over HTTPS with no redirect loop. The local resolver still had incomplete DNS propagation, so this verification pinned the Cloudflare edge IP while preserving the hostname and TLS verification.

SQLite lives in `data/oculos-escuros.db`; uploads in `media/`. Both survive container replacement. `.env` is generated on the server with a new secret, never copied from development. Demo content is seeded independently. No default admin account exists.

## First admin

Before enabling public admin, open http://192.168.1.60:3800/admin from your LAN and create the first account. The Raspberry Pi gateway deliberately returns 403 for `/admin` and `/api/users`. After claiming the account, remove that blocking location from `/etc/nginx/sites-available/oculos`, then `sudo nginx -t && sudo systemctl reload nginx`. Only enable public admin over working HTTPS.

## DNS and router

Reserve `192.168.1.40` and `192.168.1.60` in DHCP.

Keep router TCP 80 forwarded to `192.168.1.40:80`; TCP 443 to `192.168.1.40:443`. Each public IP/port has a single destination. Nginx on `.40` chooses the upstream by hostname: existing apps keep their routes; `oculos.rscoder.com` goes to `192.168.1.60:3800`. Do not forward 3800 or the database to the Internet.

In Cloudflare add A `oculos` -> `193.126.170.94` (current rasp-wan public IP; confirm it if your ISP changes it). Do not use the private LAN address in public DNS. Remove conflicting AAAA records unless IPv6 has separately been configured. Start DNS-only for certificate issuance:

```sh
ssh rasp-wan
sudo certbot --nginx -d oculos.rscoder.com --non-interactive --agree-tos --redirect
sudo nginx -t
```

After the valid certificate is installed, enable the orange cloud and use Full (strict) for this hostname. Preserve the zone's existing encryption configuration for other apps. Do not enable blanket caching on admin or API responses. DNS is managed by the user.

## Automatic deploy (CI/CD)

Every push to `main` runs `.github/workflows/deploy.yml`. The `check` job (GitHub-hosted) runs `pnpm typecheck` and `pnpm test`; pull requests stop there. If it passes, the `deploy` job runs on the self-hosted runner `oculos-staging` on this server (`~/actions-runner`, systemd unit `actions.runner.GuuhBoss-oculosescuros.oculos-staging.service`, runs as `guuhboss`) and calls `sudo -n /usr/local/sbin/oculos-deploy <checkout> <sha>`.

`oculos-deploy` (source: `deploy/oculos-deploy.sh`, installed root:root 755) rsyncs the checkout into `/home/guuhboss/oculos-staging` without touching `.env`, `data/`, `media/` or `backups/`, tags the current image `oculos-staging:prev`, builds, takes a backup, migrates, and runs `up -d --wait`. If the new container is unhealthy it starts `:prev` again and the job fails (migrations are not rolled back). The deployed commit is written to `.deployed-sha`. The only passwordless sudo is `/etc/sudoers.d/oculos-deploy`: `guuhboss ALL=(root) NOPASSWD: /usr/local/sbin/oculos-deploy`.

Changing `deploy/oculos-deploy.sh` in git does not update the installed copy; reinstall it by hand with `sudo install -o root -g root -m 755 deploy/oculos-deploy.sh /usr/local/sbin/oculos-deploy`. Re-run a deploy from the Actions tab (`workflow_dispatch`). Runner logs: `journalctl -u actions.runner.GuuhBoss-oculosescuros.oculos-staging -n 100`.

## Manual update

Sync source only; preserve `.env`, `data/`, `media/`, and `backups/`. Keep a copy/tag of the current image before rebuilding. Take a backup before schema changes.

```sh
cd /home/guuhboss/oculos-staging
sudo /usr/local/sbin/oculos-staging-backup
sudo docker compose -f compose.staging.yml build
sudo docker compose -f compose.staging.yml run --rm web pnpm migrate
sudo docker compose -f compose.staging.yml up -d --wait
sudo docker compose -f compose.staging.yml ps
```

`pnpm seed` is idempotent and optional on subsequent deployments. `next start` also applies production migrations. Changing NEXT_PUBLIC_SERVER_URL requires rebuilding.

## Backup and restore

`oculos-staging-backup.timer` runs at 04:15 server time, keeping approximately seven days of local snapshots. The script briefly stops only this app to capture consistent database + uploads + secret, and starts it again with a trap. Archives are root-only in `backups/`. These are local recovery copies; there is no off-server backup.

To restore, stop `web`, save the current data/media/.env elsewhere, extract the chosen archive into the project directory as root, restore data/media ownership to UID/GID 1000 and `.env` mode 600, then start the matching application image. Check database integrity and HTTP before considering recovery complete. An image downgrade alone cannot undo database migrations.

Logs: `sudo docker compose -f compose.staging.yml logs --tail=100 web`.
Timer: `systemctl list-timers oculos-staging-backup.timer`.

The homepage remains a demo; booking sends no server email. No mail adapter is configured. The gateway sends `X-Robots-Tag: noindex, nofollow, noarchive`; this is not authentication.
