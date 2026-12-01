#!/usr/bin/env bash
# Copies Back To Eden's data out of the Docker volume to /var/backups/backtoeden,
# one compressed file per day, and deletes copies older than KEEP_DAYS.
#
# The app already writes a consistent database snapshot every night inside the
# volume (/app/data/backups). This script copies the newest snapshot plus the
# community photos to a separate folder, so losing the volume does not lose
# everything. Copy /var/backups/backtoeden to another machine or cloud storage
# as well: a backup on the same server does not survive losing the server.
#
# Run by cron (setup-server.sh), or by hand: sudo deploy/afrihost/backup.sh
set -euo pipefail

DEST=${DEST:-/var/backups/backtoeden}
# The privacy policy promises deleted data leaves backups within 30 days.
KEEP_DAYS=${KEEP_DAYS:-30}
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"

mkdir -p "$DEST"
chmod 700 "$DEST"
STAMP=$(date +%Y-%m-%d)

# Make sure today's snapshot exists before copying (the app writes one a day).
LATEST=$(docker compose exec -T app sh -c 'ls -1 /app/data/backups 2>/dev/null | grep -E "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" | sort | tail -1' || true)
if [ -z "$LATEST" ]; then
  echo "$(date) No snapshot found in /app/data/backups; is the app running?" >&2
  exit 1
fi

docker compose exec -T app tar -C /app/data -czf - "backups/$LATEST" uploads \
  > "$DEST/backtoeden-$STAMP.tar.gz.part"
mv "$DEST/backtoeden-$STAMP.tar.gz.part" "$DEST/backtoeden-$STAMP.tar.gz"
chmod 600 "$DEST/backtoeden-$STAMP.tar.gz"

find "$DEST" -name 'backtoeden-*.tar.gz' -mtime +"$KEEP_DAYS" -delete
echo "$(date) Backed up snapshot $LATEST to $DEST/backtoeden-$STAMP.tar.gz"
