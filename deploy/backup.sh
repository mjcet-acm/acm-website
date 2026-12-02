#!/usr/bin/env bash
# Nightly backup of one environment: PostgreSQL dump + uploaded media.
# Usage: backup.sh <env-dir-name>   e.g. acm-staging | acm-production
# Retention: BACKUP_KEEP_DAYS (default 14). Optional off-box copy: BACKUP_REMOTE (scp target).
set -euo pipefail
umask 077

NAME="${1:?environment dir name, e.g. acm-staging}"
BASE="$HOME/apps/$NAME"
ENVF="$BASE/shared/.env"
OUT="$HOME/backups/${NAME#acm-}"
KEEP="${BACKUP_KEEP_DAYS:-14}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
LOG="$BASE/shared/logs/backup.log"

mkdir -p "$OUT" "$(dirname "$LOG")"
log() { printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" | tee -a "$LOG"; }
trap 'log "FAILED at line $LINENO"; exit 1' ERR

get() { grep -E "^$1=" "$ENVF" | head -1 | cut -d= -f2-; }
DBURL="$(get DATABASE_URL)"
MEDIA="$(get MEDIA_DIR)"
[ -n "$DBURL" ] || { log "no DATABASE_URL"; exit 1; }

rest="${DBURL#postgresql://}"
USERPASS="${rest%%@*}"; DBUSER="${USERPASS%%:*}"; export PGPASSWORD="${USERPASS#*:}"
DBNAME="${rest##*/}"; DBNAME="${DBNAME%%\?*}"
HOSTENC="${rest#*@}"; HOSTENC="${HOSTENC%%/*}"
PGHOST_DIR="$(printf '%b' "${HOSTENC//%/\\x}")"

DUMP="$OUT/db-$STAMP.dump"
pg_dump -h "$PGHOST_DIR" -U "$DBUSER" -d "$DBNAME" -Fc --no-owner --no-acl -f "$DUMP"
pg_restore -l "$DUMP" > /dev/null
log "db dump ok: $(basename "$DUMP") $(du -h "$DUMP" | cut -f1)"

if [ -n "$MEDIA" ] && [ -d "$MEDIA" ]; then
  tar -C "$(dirname "$MEDIA")" -czf "$OUT/media-$STAMP.tar.gz" "$(basename "$MEDIA")"
  tar -tzf "$OUT/media-$STAMP.tar.gz" > /dev/null
  log "media ok: media-$STAMP.tar.gz $(du -h "$OUT/media-$STAMP.tar.gz" | cut -f1)"
fi

( cd "$OUT" && sha256sum db-"$STAMP".dump media-"$STAMP".tar.gz 2>/dev/null > "sum-$STAMP.txt" || true )

if [ -n "${BACKUP_REMOTE:-}" ]; then
  scp -q -o BatchMode=yes "$OUT"/*"$STAMP"* "$BACKUP_REMOTE" && log "off-box copy ok" || log "off-box copy FAILED"
fi

find "$OUT" -type f \( -name 'db-*' -o -name 'media-*' -o -name 'sum-*' \) -mtime +"$KEEP" -print -delete | sed 's/^/pruned /' | while read -r l; do log "$l"; done
log "backup complete"
