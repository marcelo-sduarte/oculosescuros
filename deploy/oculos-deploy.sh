#!/bin/sh
# Run as root on 192.168.1.60; installed as /usr/local/sbin/oculos-deploy (root:root 755).
# Called by the GitHub Actions runner through a single NOPASSWD sudoers rule:
#   sudo -n /usr/local/sbin/oculos-deploy <checkout-dir> <commit-sha>
# Syncs source only (.env, data/, media/, backups/ are never touched), keeps the previous
# image as oculos-staging:prev, builds, backs up, migrates and starts. If the new container
# does not become healthy the previous image is started again. Migrations are not undone.
set -eu
src=${1:-}
sha=${2:-}
app=/home/guuhboss/oculos-staging
work=/home/guuhboss/actions-runner/_work/
compose="docker compose -f compose.staging.yml"

case "$sha" in *[!0-9a-f]* | '') echo "bad sha: $sha" >&2; exit 2 ;; esac
[ ${#sha} -eq 40 ] || { echo "bad sha: $sha" >&2; exit 2; }
src=$(realpath -e -- "$src")
case "$src/" in "$work"*) ;; *) echo "source must be under $work" >&2; exit 2 ;; esac
[ -f "$src/compose.staging.yml" ] || { echo "no compose.staging.yml in $src" >&2; exit 2; }

exec 8>/run/lock/oculos-deploy.lock
flock 8

echo "==> sync $sha"
rsync -a --delete \
  --exclude=/.git/ --exclude=/.github/ --exclude=/designs/ \
  --exclude=/.env --exclude=/data/ --exclude=/media/ --exclude=/backups/ \
  --exclude=/node_modules/ --exclude=/.next/ --exclude=/.deployed-sha \
  "$src/" "$app/"
cd "$app"

echo "==> build"
if docker image inspect oculos-staging:local >/dev/null 2>&1; then
  docker tag oculos-staging:local oculos-staging:prev
fi
$compose build

echo "==> backup"
/usr/local/sbin/oculos-staging-backup

echo "==> migrate"
$compose run --rm web pnpm migrate

echo "==> start"
if ! $compose up -d --wait; then
  echo "!! new container unhealthy; starting previous image" >&2
  $compose logs --tail=80 web >&2 || true
  if docker image inspect oculos-staging:prev >/dev/null 2>&1; then
    docker tag oculos-staging:prev oculos-staging:local
    $compose up -d --wait || true
  fi
  exit 1
fi

code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 http://192.168.1.60:3800/)
[ "$code" = 200 ] || { echo "homepage returned $code" >&2; exit 1; }

echo "$sha" > .deployed-sha
docker image prune -f >/dev/null
echo "==> deployed $sha"
