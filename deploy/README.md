# deploy/

Scripts that run on the ACM cPanel host (LiteSpeed + CloudLinux Node selector + PostgreSQL).

| File | Where it runs | Purpose |
| --- | --- | --- |
| `app.cjs` | server, `apps/<env>/app/` | Launcher used by LiteSpeed's `lsnode`. Loads `shared/.env`, starts `current/server.js`, or serves a 503 holding page if no release exists. |
| `deploy-gate.sh` | server, `~/apps/bin/` | SSH forced command for the CI keys. Allows only: rsync into `releases/<id>/`, `activate <id>`, `status`. |
| `activate-release.sh` | server, `~/apps/bin/` | Atomic symlink switch, health check, automatic rollback, prunes old releases. |
| `backup.sh` | server cron, 02:17 / 02:37 | `pg_dump` + media tarball, verified, 14 day retention. |
| `healthcheck.sh` | server cron, every 5 min | Emails on 2 consecutive failures and on recovery. |
| `htaccess-canonical.conf` | appended to `~/public_html/.htaccess` | 301 from `mjcet.hosting4.acm.org` and `www` to `https://mjcet.acm.org`, HTTPS-only. Re-apply if the Node selector app is ever re-registered. |

Notes learned the hard way:

- LiteSpeed starts Node through `lsnode.js`, not Passenger, and it cannot resolve pnpm's symlinked `node_modules`. The repo uses `nodeLinker: hoisted`.
- The app root must stay a stable folder (`app/`); releases are swapped under `current`.
- Production and staging have separate databases, secrets, deploy keys and cron jobs.
