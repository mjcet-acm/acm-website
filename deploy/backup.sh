#!/usr/bin/env bash
# Backup of one environment: PostgreSQL dump + uploaded media. Run nightly by cron and by
# activate-release.sh just before a new release goes live.
# Usage: backup.sh <env-dir-name> [alert-email]   e.g. acm-staging webmaster@mjcet.acm.org
# Retention: BACKUP_KEEP_DAYS (default 14). Optional off-box copy: BACKUP_REMOTE (scp target).
# On failure: exits non-zero, removes this run's unverified files and emails alert-email if given.
set -euo pipefail
umask 077

NAME="${1:?environment dir name, e.g. acm-staging}"
ALERT_TO="${2:-}"
BASE="$HOME/apps/$NAME"
ENVF="$BASE/shared/.env"
OUT="$HOME/backups/${NAME#acm-}"
KEEP="${BACKUP_KEEP_DAYS:-14}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
LOG="$BASE/shared/logs/backup.log"

mkdir -p "$OUT" "$(dirname "$LOG")"
log() { printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" | tee -a "$LOG"; }
fail() {
  trap - ERR
  log "FAILED: $*"
  # incomplete files from this run would look like a usable backup; keep only verified ones
  [ -f "$OUT/sum-$STAMP.txt" ] || rm -f "$OUT"/*-"$STAMP".*
  if [ -n "$ALERT_TO" ]; then
    printf 'The backup of %s failed: %s\nSee %s on the server.\n' "$NAME" "$*" "$LOG" \
      | mail -s "[BACKUP FAILED] $NAME" "$ALERT_TO" || log "could not send the alert email"
  fi
  exit 1
}
trap 'fail "line $LINENO"' ERR

get() { { grep -E "^$1=" "$ENVF" || true; } | head -1 | cut -d= -f2-; }
[ -r "$ENVF" ] || fail "cannot read $ENVF"
DBURL="$(get DATABASE_URL)"
MEDIA="$(get MEDIA_DIR)"
[ -n "$DBURL" ] || fail "no DATABASE_URL"

rest="${DBURL#postgresql://}"
USERPASS="${rest%%@*}"; DBUSER="${USERPASS%%:*}"; export PGPASSWORD="${USERPASS#*:}"
DBNAME="${rest##*/}"; DBNAME="${DBNAME%%\?*}"
HOSTENC="${rest#*@}"; HOSTENC="${HOSTENC%%/*}"
PGHOST_DIR="$(printf '%b' "${HOSTENC//%/\\x}")"

DUMP="db-$STAMP.dump"
FILES=("$DUMP")
pg_dump -h "$PGHOST_DIR" -U "$DBUSER" -d "$DBNAME" -Fc --no-owner --no-acl -f "$OUT/$DUMP"
pg_restore -l "$OUT/$DUMP" > /dev/null
log "db dump ok: $DUMP $(du -h "$OUT/$DUMP" | cut -f1)"

if [ -n "$MEDIA" ] && [ -d "$MEDIA" ]; then
  FILES+=("media-$STAMP.tar.gz")
  tar -C "$(dirname "$MEDIA")" -czf "$OUT/media-$STAMP.tar.gz" "$(basename "$MEDIA")"
  tar -tzf "$OUT/media-$STAMP.tar.gz" > /dev/null
  log "media ok: media-$STAMP.tar.gz $(du -h "$OUT/media-$STAMP.tar.gz" | cut -f1)"
fi

( cd "$OUT" && sha256sum "${FILES[@]}" > "sum-$STAMP.txt" )

if [ -n "${BACKUP_REMOTE:-}" ]; then
  scp -q -o BatchMode=yes "$OUT"/*"$STAMP"* "$BACKUP_REMOTE" || fail "off-box copy to BACKUP_REMOTE"
  log "off-box copy ok"
fi

find "$OUT" -type f \( -name 'db-*' -o -name 'media-*' -o -name 'sum-*' \) -mtime +"$KEEP" -print -delete | sed 's/^/pruned /' | while read -r l; do log "$l"; done
log "backup complete"
