#!/bin/sh
# Run as root on 192.168.1.60. Keeps seven local daily snapshots.
set -eu
cd /home/guuhboss/oculos-staging
umask 077
exec 9>/run/lock/oculos-staging-backup.lock
flock -n 9 || exit 0
mkdir -p backups
snapshot="backups/oculos-$(date -u +%Y%m%dT%H%M%SZ).tar.gz"
docker compose -f compose.staging.yml stop web
trap 'docker compose -f compose.staging.yml start web' EXIT HUP INT TERM
tar -czf "$snapshot.partial" data media .env
mv "$snapshot.partial" "$snapshot"
find backups -name 'oculos-*.tar.gz' -type f -mtime +7 -delete
