#!/usr/bin/env bash
# Runs ON THE SERVER. Backs up the database, switches the app to an already-uploaded release,
# checks it is healthy, and rolls back to the previous release if it is not.
#
# Usage: activate-release.sh <app-base-dir> <release-id> <public-url> [keep]
#
# Activating a release newer than the live one is a deploy: it needs a good backup first.
# Activating an older one is a rollback: the backup is attempted but a failure does not stop it.
set -uo pipefail
# finish (and roll back if needed) even if the CI job is cancelled and the SSH session drops
trap '' HUP PIPE

BASE="${1:?app base dir}"
REL="${2:?release id}"
URL="${3:?public url}"
KEEP="${4:-5}"

CUR="$BASE/current"
NEW="$BASE/releases/$REL"
RESTART="$BASE/app/tmp/restart.txt"
BACKUP="$(dirname "$0")/backup.sh"
# staging's certificate is self-signed until ACM fixes the parent DNS zone; production must verify
# (the array is never empty: older bash treats an empty array as unset under set -u)
TLS=(--proto "=https"); case "$URL" in https://staging.*) TLS=(-k) ;; esac

[ -d "$NEW" ] || { echo "release $REL not found in $BASE/releases" >&2; exit 2; }
[ -f "$NEW/server.js" ] || { echo "release $REL has no server.js" >&2; exit 2; }

exec 9> "$BASE/.activate.lock"
flock -w 600 9 || { echo "another activation is still running" >&2; exit 3; }

PREV=""
[ -L "$CUR" ] && PREV="$(readlink -f "$CUR")"

switch_to() {
  ln -sfn "$1" "$CUR.tmp" && mv -T "$CUR.tmp" "$CUR" &&
    mkdir -p "$(dirname "$RESTART")" && touch "$RESTART"
}

# waits 5 to 25 minutes: start-up migrations (such as importing seed images) run before the app answers
healthy() {
  local body
  for _ in $(seq 1 60); do
    body="$(curl -s "${TLS[@]}" --max-time 20 "$URL/api/health?type=readiness" 2>/dev/null || true)"
    case "$body" in *'"status":"ok"'*'"database":"connected"'*) return 0 ;; esac
    sleep 5
  done
  return 1
}

# release ids start with a UTC timestamp, so they sort by age
if [ -z "$PREV" ] || [[ "$REL" > "$(basename "$PREV")" ]]; then
  echo "backing up the database before activating $REL"
  bash "$BACKUP" "$(basename "$BASE")" || { echo "backup FAILED, $REL was not activated" >&2; exit 4; }
else
  echo "rolling back to $REL: backing up first, but continuing if the backup fails"
  bash "$BACKUP" "$(basename "$BASE")" || echo "WARNING: backup failed, continuing the rollback" >&2
fi

echo "switching to $REL (previous: ${PREV:-none})"
if ! switch_to "$NEW"; then
  echo "could not switch to $REL" >&2
  [ -n "$PREV" ] && switch_to "$PREV"
  exit 1
fi

if healthy; then
  echo "release $REL is healthy"
else
  echo "release $REL FAILED its health check" >&2
  if [ -n "$PREV" ] && [ -d "$PREV" ]; then
    echo "rolling back to $PREV" >&2
    switch_to "$PREV"
    healthy && echo "rollback healthy" >&2 || echo "ROLLBACK ALSO UNHEALTHY" >&2
  fi
  exit 1
fi

# keep the newest $KEEP releases, never the live one or the previous one
LIVE="$(readlink -f "$CUR")"
ls -1dt "$BASE"/releases/*/ 2>/dev/null | tail -n +$((KEEP + 1)) | while read -r d; do
  d="$(readlink -f "$d")"
  [ "$d" = "$LIVE" ] && continue
  [ "$d" = "$PREV" ] && continue
  rm -rf "$d"
  echo "pruned $(basename "$d")"
done
exit 0
