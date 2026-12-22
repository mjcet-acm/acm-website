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
PROC="${PROC_ROOT:-/proc}"   # tests point this at a fake process table

[ -d "$NEW" ] || { echo "release $REL not found in $BASE/releases" >&2; exit 2; }
[ -f "$NEW/server.js" ] || { echo "release $REL has no server.js" >&2; exit 2; }

exec 9> "$BASE/.activate.lock"
flock -w 600 9 || { echo "another activation is still running" >&2; exit 3; }

PREV=""
[ -L "$CUR" ] && PREV="$(readlink -f "$CUR")"
RELS="$(readlink -f "$BASE/releases")"
readlink "$PROC/self/cwd" > /dev/null 2>&1 ||
  { echo "cannot read process working directories in $PROC, so health checks cannot be trusted; $REL was not activated" >&2; exit 5; }

switch_to() {
  ln -sfn "$1" "$CUR.tmp" && mv -T "$CUR.tmp" "$CUR" &&
    mkdir -p "$(dirname "$RESTART")" && touch "$RESTART"
}

# true when this environment's app processes all run from release dir $1 (app.cjs chdirs into it).
# LiteSpeed restarts lazily after restart.txt, so until then the OLD process answers health checks.
serving() {
  local c d found=1
  for c in "$PROC"/[0-9]*/cwd; do
    d="$(readlink -f "$c" 2>/dev/null)" || continue
    case "$d/" in
      "$1"/*) found=0 ;;
      "$RELS"/*) return 1 ;;
    esac
  done
  return $found
}

# healthy <release-dir>: waits 5 to 25 minutes, since start-up migrations (such as importing seed images)
# run before the app answers. Keeps requesting: a request is what makes LiteSpeed start the new process.
# A response counts only if no other release's process was running before or after it.
healthy() {
  local body before
  for _ in $(seq 1 60); do
    before=1; serving "$1" && before=0
    body="$(curl -s "${TLS[@]}" --max-time 20 "$URL/api/health?type=readiness" 2>/dev/null || true)"
    case "$body" in
      *'"status":"ok"'*'"database":"connected"'*) [ "$before" = 0 ] && serving "$1" && return 0 ;;
    esac
    sleep 5
  done
  serving "$1" || echo "the app never ran only from $(basename "$1") (checked $PROC/<pid>/cwd)" >&2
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

if healthy "$(readlink -f "$NEW")"; then
  echo "release $REL is healthy"
else
  echo "release $REL FAILED its health check" >&2
  if [ -n "$PREV" ] && [ -d "$PREV" ]; then
    echo "rolling back to $PREV" >&2
    switch_to "$PREV"
    healthy "$PREV" && echo "rollback healthy" >&2 || echo "ROLLBACK ALSO UNHEALTHY" >&2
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
