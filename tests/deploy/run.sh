#!/usr/bin/env bash
# Tests for deploy/*.sh with temporary directories and stub commands; needs no server.
# Usage: bash tests/deploy/run.sh
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
T="$(mktemp -d)"
trap '[ -n "${KEEP_TMP:-}" ] || rm -rf "$T"' EXIT
PASS=0
FAIL=0
check() { # check <name> <command...>
  local name="$1"; shift
  if "$@"; then PASS=$((PASS + 1)); echo "ok   $name"; else FAIL=$((FAIL + 1)); echo "FAIL $name"; fi
}
has() { grep -q -- "$2" "$1"; }

STUBS="$T/stubs"
mkdir -p "$STUBS"
stub() { printf '#!/usr/bin/env bash\n%s\n' "$2" > "$STUBS/$1"; chmod +x "$STUBS/$1"; }
export PATH="$STUBS:$PATH"
stub sleep ':'
# public check (-w) answers by flag file. The server-side readiness check is answered by the app
# process (fake pid 100 in \$STUB_PROC), which like LiteSpeed moves to the live release only after
# \$STUB_PROC/lag further requests (default 0: the first request after a switch restarts it).
stub curl "echo \"\$*\" >> '$T/curl.args'
case \" \$* \" in *' -w '*) [ -f '$T/public-down' ] && echo 503 || echo 200; exit 0 ;; esac
P=\"\$STUB_PROC\"; want=\"\$(readlink -f \"\$STUB_BASE/current\")\"
if [ \"\$want\" != \"\$(readlink -f \"\$P/100/cwd\" 2>/dev/null)\" ]; then
  n=\$(( \$(cat \"\$P/pending\" 2>/dev/null || echo 0) + 1 ))
  if [ \"\$n\" -gt \"\$(cat \"\$P/lag\" 2>/dev/null || echo 0)\" ]; then mkdir -p \"\$P/100\"; ln -sfn \"\$want\" \"\$P/100/cwd\"; n=0; fi
  echo \"\$n\" > \"\$P/pending\"
fi
[ -f \"\$P/100/cwd/healthy\" ] && echo '{\"status\":\"ok\",\"type\":\"readiness\",\"database\":\"connected\"}'
exit 0"

ID1=20261201-100000-aaaaaaa
ID2=20261202-100000-bbbbbbb
ID3=20261203-100000-ccccccc

echo "# deploy-gate.sh"
GH="$T/gate-home"
mkdir -p "$GH/apps/bin" "$GH/apps/acm-staging/releases"
printf '#!/usr/bin/env bash\necho "activate-release $*"\n' > "$GH/apps/bin/activate-release.sh"
stub rsync 'echo "rsync $*"'
gate() { HOME="$GH" SSH_ORIGINAL_COMMAND="$2" bash "$ROOT/deploy/deploy-gate.sh" "$1" > "$T/gate.out" 2>&1; }
allowed() { gate "$1" "$2" && has "$T/gate.out" "$3"; }
denied() { gate "$1" "$2"; [ $? -eq 126 ]; }

check "gate allows status" allowed staging "status" "^current: "
check "gate allows activate <id> and passes the staging URL" \
  allowed staging "activate $ID1" "activate-release $GH/apps/acm-staging $ID1 https://staging.mjcet.hosting4.acm.org 5"
check "gate allows activate on production with its own URL" \
  allowed production "activate $ID1" "activate-release $GH/apps/acm-production $ID1 https://mjcet.acm.org 5"
check "gate allows rsync upload into releases/<id>" \
  allowed staging "rsync --server -logDtpre.iLsfxCIvu --delete . apps/acm-staging/releases/$ID1/" \
  "rsync --server -logDtpre.iLsfxCIvu --delete . $GH/apps/acm-staging/releases/$ID1/"
for cmd in "" "status extra" "activate" "activate $ID1 $ID2" "activate ../../etc" "activate 2026-x" \
  "activate $ID1;id" 'status $(id)' "bash -c id" "rm -rf /" \
  "rsync --server --sender -logDtpr . apps/acm-staging/releases/$ID1/" \
  "rsync --server --rsh=sh . apps/acm-staging/releases/$ID1/" \
  "rsync --server -a . apps/acm-production/releases/$ID1/" \
  "rsync --server -a . apps/acm-staging/releases/$ID1/../../../.ssh" \
  "rsync --server -a . apps/acm-staging/current/" \
  "rsync --server -a . /etc/"; do
  check "gate denies '$cmd'" denied staging "$cmd"
done
check "gate rejects an unknown environment" bash -c "! HOME='$GH' SSH_ORIGINAL_COMMAND=status bash '$ROOT/deploy/deploy-gate.sh' qa 2>/dev/null"

echo "# activate-release.sh"
mkdir -p "$T/bin"
cp "$ROOT/deploy/activate-release.sh" "$T/bin/"
printf '#!/usr/bin/env bash\necho "$1" >> "%s"\n[ ! -f "%s" ]\n' "$T/backup.calls" "$T/backup-fails" > "$T/bin/backup.sh"
URL=https://staging.mjcet.hosting4.acm.org
new_site() {
  BASE="$T/$1/apps/acm-staging"
  export STUB_BASE="$BASE"
  mkdir -p "$BASE/releases" "$BASE/app"
  rm -f "$T/backup.calls" "$T/backup-fails" "$T/curl.args"
  # fake process table: our shell, an unrelated process and the OTHER environment's app, which must be ignored
  export STUB_PROC="$T/$1-proc" PROC_ROOT="$T/$1-proc"
  mkdir -p "$STUB_PROC/self" "$STUB_PROC/200" "$STUB_PROC/300" "$T/$1/apps/acm-production/releases/$ID1"
  ln -s / "$STUB_PROC/self/cwd"; ln -s / "$STUB_PROC/200/cwd"
  ln -s "$T/$1/apps/acm-production/releases/$ID1" "$STUB_PROC/300/cwd"
}
n=0
mkrel() { # mkrel <id> [healthy]
  mkdir -p "$BASE/releases/$1"
  touch "$BASE/releases/$1/server.js"
  [ "${2:-}" = healthy ] && touch "$BASE/releases/$1/healthy"
  n=$((n + 1)); touch -d "@$((1700000000 + n * 60))" "$BASE/releases/$1"
}
activate() { bash "$T/bin/activate-release.sh" "$BASE" "$1" "${3:-$URL}" "${2:-5}" > "$T/act.out" 2>&1; }
live() { [ "$(basename "$(readlink -f "$BASE/current")")" = "$1" ]; }
rc() { [ "$1" -eq "$2" ]; }

new_site a
mkrel $ID1 healthy; mkrel $ID2 healthy; mkrel $ID3
ln -s "$BASE/releases/$ID1" "$BASE/current"
activate $ID2; r=$?
check "activate: healthy release goes live" rc $r 0
check "activate: switched current" live $ID2
check "activate: restart requested" test -f "$BASE/app/tmp/restart.txt"
check "activate: backed up the environment first" has "$T/backup.calls" "^acm-staging$"
check "activate: staging tolerates its self-signed certificate" has "$T/curl.args" " -k "
activate $ID3; r=$?
check "activate: unhealthy release fails" rc $r 1
check "activate: unhealthy release is rolled back" live $ID2
touch "$T/backup-fails"
rm -rf "$BASE/releases/$ID3"; mkrel $ID3 healthy
activate $ID3; r=$?
check "activate: failed backup stops a deploy" rc $r 4
check "activate: failed backup leaves the live release" live $ID2
activate $ID1; r=$?
check "activate: failed backup does not block a rollback" rc $r 0
check "activate: rollback went live" live $ID1
activate 20261209-100000-missing; r=$?
check "activate: unknown release is refused" rc $r 2

new_site b
mkrel $ID1 healthy; mkrel $ID2 healthy
ln -s "$BASE/releases/$ID1" "$BASE/current"
activate $ID2 5 https://mjcet.acm.org
check "activate: production verifies its certificate" bash -c "! grep -q -- ' -k ' '$T/curl.args' && grep -q -- '--proto =https' '$T/curl.args'"

new_site c-real
for i in 1 2 3 4 5 6 7 8; do mkrel "2026120$i-100000-r$i" healthy; done
ln -s "$BASE/releases/20261208-100000-r8" "$BASE/current"
ln -s "$T/c-real" "$T/c-link"
BASE="$T/c-link/apps/acm-staging"; export STUB_BASE="$BASE"
activate 20261202-100000-r2 3; r=$?
check "prune: rollback to an old release succeeds" rc $r 0
check "prune: keeps the newest 3, the live and the previous release" \
  test "$(ls "$BASE/releases" | tr '\n' ' ')" = "20261202-100000-r2 20261206-100000-r6 20261207-100000-r7 20261208-100000-r8 "

new_site d
mkrel $ID1 healthy; mkrel $ID2 healthy; mkrel $ID3
ln -s "$BASE/releases/$ID1" "$BASE/current"
mkdir -p "$STUB_PROC/100"; ln -s "$BASE/releases/$ID1" "$STUB_PROC/100/cwd"
echo 2 > "$STUB_PROC/lag"
activate $ID2; r=$?
check "restart lag: answers from the old process are ignored until the new one runs" \
  bash -c "[ $r -eq 0 ] && [ \$(grep -c readiness '$T/curl.args') -ge 4 ]"
check "restart lag: new release is live" live $ID2
echo 999999 > "$STUB_PROC/lag"
activate $ID3; r=$?
check "restart lag: old process answering for a release that never starts fails" rc $r 1
check "restart lag: ... and is rolled back" live $ID2
check "restart lag: ... and says why" has "$T/act.out" "never ran only from $ID3"
check "restart lag: rollback is verified on the restored release" has "$T/act.out" "rollback healthy"
PROC_ROOT="$T/no-proc" activate $ID3; r=$?
check "unreadable process table refuses to activate" bash -c "[ $r -eq 5 ] && ! grep -q '$ID3' '$T/backup.calls' 2>/dev/null"
check "unreadable process table leaves the live release" live $ID2

echo "# backup.sh"
BH="$T/backup-home"
ENVD="$BH/apps/acm-staging/shared"
OUT="$BH/backups/staging"
mkdir -p "$ENVD/media"
echo "photo" > "$ENVD/media/a.jpg"
stub pg_dump "while [ \$# -gt 0 ]; do [ \"\$1\" = -f ] && f=\"\$2\"; shift; done
echo partial > \"\$f\"; [ ! -f '$T/pgdump-fails' ]"
stub pg_restore 'exit 0'
stub mail "echo \"\$*\" > '$T/mail.args'"
backup() { HOME="$BH" bash "$ROOT/deploy/backup.sh" acm-staging "$@" > "$T/backup.out" 2>&1; }

printf 'DATABASE_URL=postgresql://u:p@%%2Fvar%%2Frun%%2Fpostgresql/acm\nMEDIA_DIR=%s\n' "$ENVD/media" > "$ENVD/.env"
backup admin@example.org; r=$?
check "backup: succeeds" rc $r 0
check "backup: checksums cover the dump and the media" bash -c "cd '$OUT' && [ \$(cat sum-*.txt | wc -l) -eq 2 ] && sha256sum -c --quiet sum-*.txt"
check "backup: no alert on success" test ! -f "$T/mail.args"

rm -rf "$OUT"
printf 'DATABASE_URL=postgresql://u:p@%%2Fvar%%2Frun%%2Fpostgresql/acm\n' > "$ENVD/.env"
backup; r=$?
check "backup: works without MEDIA_DIR" rc $r 0

rm -rf "$OUT"; touch "$T/pgdump-fails"
printf 'DATABASE_URL=postgresql://u:p@%%2Fvar%%2Frun%%2Fpostgresql/acm\nMEDIA_DIR=%s\n' "$ENVD/media" > "$ENVD/.env"
backup admin@example.org; r=$?
check "backup: pg_dump failure fails the backup" rc $r 1
check "backup: failure leaves no partial dump" bash -c "grep -q 'FAILED' '$T/backup.out' && [ -z \"\$(ls -A '$OUT')\" ]"
check "backup: failure emails the alert address" has "$T/mail.args" "\[BACKUP FAILED\] acm-staging admin@example.org"
rm -f "$T/pgdump-fails" "$T/mail.args"

rm "$ENVD/.env"
backup admin@example.org; r=$?
check "backup: missing .env fails and alerts" bash -c "[ $r -eq 1 ] && [ -f '$T/mail.args' ]"

echo "# ci-release.sh"
export SSH_USER=u SSH_HOST=h
# status lists the uploaded releases (newest first, as the gate does) and the live one
stub ssh "cmd=\"\${*: -1}\"; echo \"\$cmd\" >> '$T/ssh.calls'
case \"\$cmd\" in
  status) echo \"current: \$(cat '$T/live')\"; cat '$T/releases' ;;
  activate\\ *) [ -f '$T/activate-fails' ] && exit 1; [ -f '$T/activate-noop' ] || echo \"\${cmd#activate }\" > '$T/live' ;;
  *) exit 126 ;;
esac"
ci() { bash "$ROOT/deploy/ci-release.sh" "$@" > "$T/ci.out" 2> "$T/ci.err"; }
reset_ci() { rm -f "$T"/ssh.calls "$T"/curl.args "$T"/activate-* "$T/public-down"; echo "$1" > "$T/live"; printf '%s\n' $ID3 $ID2 $ID1 > "$T/releases"; }

reset_ci $ID1
ci activate production $ID2 https://mjcet.acm.org; r=$?
check "ci: activate succeeds when the release is live and healthy" rc $r 0
check "ci: activate uses only activate and status" test "$(tr '\n' ' ' < "$T/ssh.calls")" = "activate $ID2 status "
check "ci: production public check verifies TLS" bash -c "! grep -q -- ' -k ' '$T/curl.args'"
reset_ci $ID1
ci activate staging $ID2 https://staging.example; r=$?
check "ci: staging public check tolerates self-signed TLS" bash -c "[ $r -eq 0 ] && grep -q -- '-k' '$T/curl.args'"
reset_ci $ID1; touch "$T/activate-fails"
ci activate staging $ID2 https://staging.example; r=$?
check "ci: failed activation fails" rc $r 1
reset_ci $ID1; touch "$T/activate-noop"
ci activate staging $ID2 https://staging.example; r=$?
check "ci: fails when another release is live" bash -c "[ $r -eq 1 ] && grep -q 'expected $ID2' '$T/ci.err'"
reset_ci $ID1; touch "$T/public-down"
ci activate staging $ID2 https://staging.example; r=$?
check "ci: fails when the public site is unhealthy" rc $r 1
reset_ci $ID1
ci activate staging "$ID2;reboot" https://staging.example; r=$?
check "ci: rejects a malformed id without connecting" bash -c "[ $r -eq 2 ] && [ ! -f '$T/ssh.calls' ]"

reset_ci $ID3
ci rollback-target; r=$?
check "ci: rollback target defaults to the release before the live one" bash -c "[ $r -eq 0 ] && [ \"\$(cat '$T/ci.out')\" = $ID2 ]"
reset_ci $ID2
ci rollback-target
check "ci: default ignores releases newer than the live one" test "$(cat "$T/ci.out")" = $ID1
reset_ci $ID1
ci rollback-target; r=$?
check "ci: no older release is an error" rc $r 1
reset_ci $ID3
ci rollback-target $ID1
check "ci: explicit release is used" test "$(cat "$T/ci.out")" = $ID1
ci rollback-target "$ID1 && reboot"; r=$?
check "ci: explicit malformed release is rejected" rc $r 2
ci rollback-target $ID3; r=$?
check "ci: explicit release that is already live is rejected" rc $r 1

echo "$PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
