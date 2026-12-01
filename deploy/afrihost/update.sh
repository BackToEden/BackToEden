#!/usr/bin/env bash
# Installs the newest version of Back To Eden from GitHub.
#   sudo deploy/afrihost/update.sh
# Takes a backup first, rebuilds the image, restarts, and checks health.
# Installed phones pick up the new version by themselves ("A new version of
# Back To Eden is ready - Refresh").
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"

echo "==> Backup before updating"
./backup.sh || echo "Backup failed; continuing (check the log above)."

echo "==> Fetching the latest code"
git -C ../.. pull --ff-only

echo "==> Building and restarting"
docker compose build app
docker compose up -d

echo "==> Waiting for the health check"
for _ in $(seq 1 30); do
  if docker compose exec -T app node -e "fetch('http://127.0.0.1:3001/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; then
    echo "Back To Eden is up."
    exit 0
  fi
  sleep 2
done
echo "The app did not report healthy. Check: docker compose logs --tail=100 app" >&2
exit 1
