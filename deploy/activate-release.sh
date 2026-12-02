#!/usr/bin/env bash
# Runs ON THE SERVER. Switches the app to an already-uploaded release, checks it
# is healthy, and rolls back to the previous release if it is not.
#
# Usage: activate-release.sh <app-base-dir> <release-id> <public-url> [keep]
set -uo pipefail

BASE="${1:?app base dir}"
REL="${2:?release id}"
URL="${3:?public url}"
KEEP="${4:-5}"

CUR="$BASE/current"
NEW="$BASE/releases/$REL"
RESTART="$BASE/app/tmp/restart.txt"

[ -d "$NEW" ] || { echo "release $REL not found in $BASE/releases" >&2; exit 2; }
[ -f "$NEW/server.js" ] || { echo "release $REL has no server.js" >&2; exit 2; }

PREV=""
[ -L "$CUR" ] && PREV="$(readlink -f "$CUR")"

switch_to() {
  ln -sfn "$1" "$CUR.tmp" && mv -T "$CUR.tmp" "$CUR"
  mkdir -p "$(dirname "$RESTART")" && touch "$RESTART"
}

healthy() {
  local i body
  for i in $(seq 1 24); do
    body="$(curl -sk --max-time 20 "$URL/api/health?type=readiness" 2>/dev/null || true)"
    case "$body" in *'"status":"ok"'*'"database":"connected"'*) return 0 ;; esac
    sleep 5
  done
  return 1
}

echo "switching to $REL (previous: ${PREV:-none})"
switch_to "$NEW"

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
  d="${d%/}"
  [ "$d" = "$LIVE" ] && continue
  [ "$d" = "$PREV" ] && continue
  rm -rf "$d"
  echo "pruned $(basename "$d")"
done
exit 0
