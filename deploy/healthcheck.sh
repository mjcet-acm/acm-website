#!/usr/bin/env bash
# Cron health check. Emails ALERT_TO on the 2nd consecutive failure, and once on recovery.
# Usage: healthcheck.sh <env-dir-name> <url> <alert-email>
set -uo pipefail
NAME="${1:?}"; URL="${2:?}"; TO="${3:?}"
STATE="$HOME/apps/$NAME/shared/.health-state"
mkdir -p "$(dirname "$STATE")"
fails=0; alerted=0
[ -f "$STATE" ] && read -r fails alerted < "$STATE"

# staging's certificate is self-signed until ACM fixes the parent DNS zone; production must verify
# (the array is never empty: older bash treats an empty array as unset under set -u)
TLS=(--proto "=https"); case "$URL" in https://staging.*) TLS=(-k) ;; esac
body="$(curl -s "${TLS[@]}" --max-time 25 "$URL/api/health?type=readiness" 2>/dev/null || true)"
case "$body" in
  *'"status":"ok"'*'"database":"connected"'*)
    if [ "$alerted" = "1" ]; then
      printf 'The site %s is healthy again.\n' "$URL" | mail -s "[RECOVERED] $NAME" "$TO"
    fi
    echo "0 0" > "$STATE" ;;
  *)
    fails=$((fails + 1))
    if [ "$fails" -ge 2 ] && [ "$alerted" != "1" ]; then
      printf 'The site %s failed its health check %s times in a row.\nLast response: %s\n' "$URL" "$fails" "${body:-<none>}" \
        | mail -s "[DOWN] $NAME" "$TO"
      alerted=1
    fi
    echo "$fails $alerted" > "$STATE" ;;
esac
