# deploy/

Scripts for the ACM cPanel host (LiteSpeed + CloudLinux Node selector + PostgreSQL) and the GitHub
Actions jobs that deploy to it. Tests: `bash tests/deploy/run.sh` (stubs only, no server needed; runs in CI).

| File | Where it runs | Purpose |
| --- | --- | --- |
| `app.cjs` | server, `apps/<env>/app/` | Launcher used by LiteSpeed's `lsnode`. Loads `shared/.env`, starts `current/server.js`, or serves a 503 holding page if no release exists. |
| `deploy-gate.sh` | server, `~/apps/bin/` | SSH forced command for the CI keys. Allows only: rsync into `releases/<id>/`, `activate <id>`, `status`. |
| `activate-release.sh` | server, `~/apps/bin/` | Backs up the database, switches the `current` symlink, health-checks (up to 5 minutes or more), counting a healthy answer only once every app process of that environment runs from the new release (`/proc/<pid>/cwd`; LiteSpeed restarts lazily, so the old process answers first), rolls back automatically, prunes old releases. One activation at a time per environment (lock file). |
| `backup.sh` | server cron (02:17 / 02:37) and before each activation | `pg_dump` + media tarball, verified, checksummed, 14 day retention. Emails the address given as its 2nd argument on failure. |
| `healthcheck.sh` | server cron, every 5 min | Emails on 2 consecutive failures and on recovery. |
| `backup-gate.sh` | server, `~/apps/bin/` | Forced command for the off-site backup key: read-only rsync of `~/backups/`. |
| `pull-backups.sh` | a machine the chapter controls | Pulls the backups off the server and checks the newest checksum. |
| `ci-release.sh` | GitHub Actions | `activate`: activates a release, then checks with `status` that it is the live one and that the public health check passes. `rollback-target`: picks the release to roll back to. Uses only `status` and `activate`. |
| `htaccess-canonical.conf` | appended to `~/public_html/.htaccess` | 301 from `mjcet.hosting4.acm.org` and `www` to `https://mjcet.acm.org`, HTTPS-only. Re-apply if the Node selector app is ever re-registered. |

## Activation, backups and rollback

- A deploy (activating a release newer than the live one) runs `backup.sh` first. **If the backup fails, the release is
  not activated.** Rolling back (activating an older release) also tries a backup but continues if it fails.
- Pre-deploy backups live with the nightly ones in `~/backups/<env>/` and follow the same 14 day retention, so frequent
  deploys use more disk.
- TLS: production's certificate is verified. Staging's is self-signed (ACM's parent DNS zone breaks AutoSSL), so checks
  against `https://staging.*` skip verification. Nothing else does.
- **Rollback only switches code. It never reverses database migrations.** Migrations run when the app starts; if older
  code cannot work with the migrated schema, restore the backup taken just before the deploy (HANDOVER section 6).

## Install or update server scripts

Do this whenever a file marked "server" above changes in `main`. Deploys keep working with the old scripts until then;
they just skip the pre-deploy backup, the lock and the production certificate check.

```
# from a checkout of main, on your own machine
scp deploy/deploy-gate.sh deploy/activate-release.sh deploy/backup.sh deploy/healthcheck.sh deploy/backup-gate.sh \
    mjcethosting@d17206.use2.stableserver.net:apps/bin/
ssh mjcethosting@d17206.use2.stableserver.net 'chmod 700 ~/apps/bin/*.sh && bash -n ~/apps/bin/*.sh && command -v flock'
```

Then, once, add the alert address to the two backup lines in `crontab -e`, e.g.
`bash ~/apps/bin/backup.sh acm-production webmaster@mjcet.acm.org`. Finally run the **Deploy** workflow for staging and
check its log shows "backing up the database before activating".

Notes learned the hard way:

- LiteSpeed starts Node through `lsnode.js`, not Passenger, and it cannot resolve pnpm's symlinked `node_modules`. The repo uses `nodeLinker: hoisted`.
- The app root must stay a stable folder (`app/`); releases are swapped under `current`.
- Production and staging have separate databases, secrets, deploy keys and cron jobs.
