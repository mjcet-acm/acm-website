#!/usr/bin/env bash
# Forced command for the CI deploy key (see authorized_keys: command="...deploy-gate staging",restrict).
# The key can ONLY: upload into releases/<id>/ with rsync, activate a release, or report status.
set -euo pipefail

ENVNAME="${1:-}"
HOME_DIR="${HOME:-/home/mjcethosting}"
case "$ENVNAME" in
  staging)    BASE="$HOME_DIR/apps/acm-staging";    URL="https://staging.mjcet.hosting4.acm.org" ;;
  production) BASE="$HOME_DIR/apps/acm-production"; URL="https://mjcet.acm.org" ;;
  *) echo "deploy-gate: unknown environment" >&2; exit 2 ;;
esac

LOG="$BASE/shared/logs/deploy.log"
log() { mkdir -p "$(dirname "$LOG")" 2>/dev/null && printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" >> "$LOG" 2>/dev/null || true; }
deny() { log "DENIED: ${SSH_ORIGINAL_COMMAND:-<none>}"; echo "deploy-gate: denied" >&2; exit 126; }

CMD="${SSH_ORIGINAL_COMMAND:-}"
[ -n "$CMD" ] || deny
[[ "$CMD" =~ ^[A-Za-z0-9\ ._/=,+:~-]+$ ]] || deny

read -r -a ARGS <<< "$CMD"
RELID_RE='^[0-9]{8}-[0-9]{6}-[A-Za-z0-9._-]{1,40}$'

case "${ARGS[0]}" in
  rsync)
    [ "${ARGS[1]:-}" = "--server" ] || deny
    OPTS=(); POS=()
    for tok in "${ARGS[@]:2}"; do
      if [[ "$tok" == --* ]]; then
        [ "$tok" = "--delete" ] || deny
        OPTS+=("$tok")
      elif [[ "$tok" == -* ]]; then
        [[ "$tok" =~ ^-[A-Za-z0-9.]+$ ]] || deny
        OPTS+=("$tok")
      else
        POS+=("$tok")
      fi
    done
    [ "${#POS[@]}" -eq 2 ] && [ "${POS[0]}" = "." ] || deny
    DEST="${POS[1]}"
    DEST="${DEST#"$HOME_DIR"/}"; DEST="${DEST#\~/}"; DEST="${DEST%/}"
    PREFIX="apps/$(basename "$BASE")/releases/"
    [[ "$DEST" == "$PREFIX"* ]] || deny
    ID="${DEST#"$PREFIX"}"
    [[ "$ID" =~ $RELID_RE ]] || deny
    log "rsync -> $ID"
    mkdir -p "$BASE/releases/$ID"
    exec rsync --server "${OPTS[@]}" . "$BASE/releases/$ID/"
    ;;
  activate)
    ID="${ARGS[1]:-}"; [ "${#ARGS[@]}" -eq 2 ] || deny
    [[ "$ID" =~ $RELID_RE ]] || deny
    log "activate $ID"
    exec bash "$HOME_DIR/apps/bin/activate-release.sh" "$BASE" "$ID" "$URL" 5
    ;;
  status)
    [ "${#ARGS[@]}" -eq 1 ] || deny
    echo "current: $(basename "$(readlink -f "$BASE/current" 2>/dev/null || echo none)")"
    ls -1t "$BASE/releases" 2>/dev/null | head -6
    ;;
  *) deny ;;
esac
