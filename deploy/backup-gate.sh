#!/usr/bin/env bash
# Forced command for the OFF-SITE BACKUP PULL key. Read-only: the key can only run an rsync
# *sender* for ~/backups/<env>/, so it can download backups and nothing else.
set -euo pipefail
HOME_DIR="${HOME:-/home/mjcethosting}"
deny() { echo "backup-gate: denied" >&2; exit 126; }

CMD="${SSH_ORIGINAL_COMMAND:-}"
[ -n "$CMD" ] || deny
[[ "$CMD" =~ ^[A-Za-z0-9\ ._/=,+:~-]+$ ]] || deny
read -r -a ARGS <<< "$CMD"

[ "${ARGS[0]}" = "rsync" ] && [ "${ARGS[1]:-}" = "--server" ] && [ "${ARGS[2]:-}" = "--sender" ] || deny
OPTS=(); POS=()
for tok in "${ARGS[@]:3}"; do
  if [[ "$tok" == --* ]]; then deny
  elif [[ "$tok" == -* ]]; then [[ "$tok" =~ ^-[A-Za-z0-9.]+$ ]] || deny; OPTS+=("$tok")
  else POS+=("$tok"); fi
done
[ "${#POS[@]}" -eq 2 ] && [ "${POS[0]}" = "." ] || deny
SRC="${POS[1]}"; SRC="${SRC#"$HOME_DIR"/}"; SRC="${SRC#\~/}"
[[ "$SRC" =~ ^backups/(production|staging)/?$ ]] || deny
exec rsync --server --sender "${OPTS[@]}" . "$HOME_DIR/${SRC%/}/"
