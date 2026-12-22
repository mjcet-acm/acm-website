#!/usr/bin/env bash
# Runs IN GITHUB ACTIONS, not on the server. Talks to deploy-gate.sh over SSH using only
# `status` and `activate`, which every installed version of the gate allows.
#
#   ci-release.sh activate <environment> <release-id> <public-url>
#       Activate an uploaded release, then check the server reports it as live and the public URL is healthy.
#   ci-release.sh rollback-target [release-id]
#       Print the release a rollback should activate: the given one, or the newest release older than the live one.
#
# Needs SSH_USER, SSH_HOST and the private key in ~/.ssh/deploy_key.
set -euo pipefail
RELID_RE='^[0-9]{8}-[0-9]{6}-[A-Za-z0-9._-]{1,40}$'

gate() {
  ssh -i ~/.ssh/deploy_key -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o BatchMode=yes \
    -o ConnectTimeout=20 -o ServerAliveInterval=30 -o ServerAliveCountMax=6 \
    "${SSH_USER:?}@${SSH_HOST:?}" "$@"
}
valid_id() { [[ "$1" =~ $RELID_RE ]] || { echo "not a valid release id: '$1'" >&2; exit 2; }; }

case "${1:-}" in
  activate)
    ENVN="${2:?environment}"; ID="${3:?release id}"; URL="${4:?public url}"
    valid_id "$ID"
    # the server rolls back by itself and exits non-zero if the release is unhealthy
    gate "activate $ID" || { echo "activation of $ID failed; the server now reports:" >&2; gate status >&2 || true; exit 1; }

    live="$(gate status | sed -n 's/^current: //p')"
    [ "$live" = "$ID" ] || { echo "expected $ID to be live, the server reports '$live'" >&2; exit 1; }
    echo "server reports $ID as live"

    # staging's certificate is self-signed until ACM fixes the parent DNS zone; production must verify
    TLS=(); [ "$ENVN" = staging ] && TLS=(-k)
    for _ in $(seq 1 12); do
      code="$(curl -s "${TLS[@]}" -o /dev/null -w '%{http_code}' --max-time 20 "$URL/api/health?type=readiness" || true)"
      [ "$code" = 200 ] && { echo "$URL is healthy"; exit 0; }
      sleep 5
    done
    echo "$URL is not healthy (last HTTP status: ${code:-none})" >&2
    exit 1
    ;;
  rollback-target)
    status="$(gate status)"
    printf '%s\n' "$status" >&2
    current="$(sed -n 's/^current: //p' <<< "$status")"
    if [ -n "${2:-}" ]; then
      target="$2"
    else
      # release ids start with a UTC timestamp, so they sort by age
      target="$(grep -E "$RELID_RE" <<< "$status" | sort | awk -v c="$current" '$0 < c' | tail -1 || true)"
      [ -n "$target" ] || { echo "no release older than '$current' is on the server" >&2; exit 1; }
    fi
    valid_id "$target"
    [ "$target" != "$current" ] || { echo "$target is already live" >&2; exit 1; }
    echo "$target"
    ;;
  *)
    echo "usage: $0 activate <environment> <release-id> <url> | rollback-target [release-id]" >&2
    exit 2
    ;;
esac
