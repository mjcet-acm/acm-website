#!/usr/bin/env bash
# Run on a machine you control (NOT the hosting server). Pulls the server's backups to a local
# folder, so a failure of the host cannot take the only copies with it.
# Usage: pull-backups.sh [dest-dir]   (default ~/acm-backups)
# Needs: ~/.ssh/acm_backup_pull (private key whose public half is restricted by backup-gate.sh)
set -euo pipefail
DEST="${1:-$HOME/acm-backups}"
KEY="${ACM_BACKUP_KEY:-$HOME/.ssh/acm_backup_pull}"
HOST="${ACM_BACKUP_HOST:-mjcethosting@d17206.use2.stableserver.net}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-60}"
umask 077
for env in production staging; do
  mkdir -p "$DEST/$env"
  rsync -a --partial -e "ssh -i $KEY -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=20" \
    "$HOST:backups/$env/" "$DEST/$env/"
  ( cd "$DEST/$env" && latest="$(ls -t sum-*.txt 2>/dev/null | head -1)" && [ -n "$latest" ] && sha256sum -c "$latest" >/dev/null ) \
    && echo "$(date -u +%FT%TZ) $env ok: $(ls "$DEST/$env" | wc -l) files, newest $(ls -t "$DEST/$env"/db-*.dump | head -1 | xargs basename)" \
    || { echo "$(date -u +%FT%TZ) $env CHECKSUM FAILED" >&2; exit 1; }
  find "$DEST/$env" -type f -mtime +"$KEEP_DAYS" -delete
done
