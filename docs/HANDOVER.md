# Handover: running the MJCET ACM website

Read this first if you are a new officer or maintainer. Everything here was true when it was written
(December 2026); check the date and the git history before trusting it blindly.

## 1. What this is

| | |
| --- | --- |
| Public site | https://mjcet.acm.org |
| Admin panel | https://mjcet.acm.org/admin |
| Staging (practice copy) | https://staging.mjcet.hosting4.acm.org (password protected) |
| Code | https://github.com/mjcet-acm/acm-website |
| Stack | Next.js 16 + Payload CMS 3 + PostgreSQL, running on the **ACM chapter cPanel hosting** (LiteSpeed, CloudLinux Node.js selector) |

Officers never need cPanel. Day to day work happens in the admin panel (section 3).

## 2. Who has access to what

| Access | Held by | Used for |
| --- | --- | --- |
| Admin panel owner role | Chapter owners (Team Access) | Inviting officers, changing roles |
| `webmaster@mjcet.acm.org` mailbox | Chapter, shared | Receives password resets and server alerts. **Keep its password in the chapter password manager.** |
| cPanel login (`mjcethosting`) | Maintainer only | Rarely: DNS zone, mailboxes, databases |
| SSH key on the server | Maintainer only | Servers, backups, emergencies |
| GitHub repo admin | Maintainer + chapter lead | Merging, approving production deploys |
| ACM hosting support / Cloudflare DNS | ACM staff | DNS records for `acm.org`. We cannot change them ourselves. |

**When officers change each year:** an owner opens Admin > Team Access, unticks *Active* for people leaving and invites the new
ones. Nobody needs a password handed over. If the maintainer changes, follow section 8.

## 3. Everyday tasks (no technical skill needed)

- **Add an event / team member / news post:** Admin > the collection > Create new > Publish. The site updates immediately.
- **Add photos to the Gallery:** for an event, open it in Admin > Events and add them under *Photos from the event*; they show on
  the event page and in the Gallery. For any other photo, upload it in Admin > Media and tick *Show on the Gallery page*. Fill in
  the alt text, which is also the caption. Event posters are added by themselves.
- **Next event banner:** the home page shows the next published event with a countdown by itself, and hides it afterwards.
- **Questions on the Contact page:** Admin > Pages > Contact > Questions and answers.
- **Registrations:** Admin > Form Submissions (visible to editors and owners only; contains students' personal data).
- **Edit a page:** Admin > Pages > Home, About, Initiatives or Contact > edit > Publish. The `events`, `team` and
  `gallery` pages only set the heading of those sections. Header, footer and social links: Admin > Globals.
- **Past events** were loaded without a start time (stored as midnight India time, so only the date shows). No registration forms.
- **Contact form:** messages are emailed to `acm@mjcollege.ac.in` (Reply goes straight to the visitor) and kept under Form Submissions.
  To change the address: Admin > Forms > Contact > Emails. Spam protection: a hidden trap field, 5 messages per visitor per
  10 minutes and 40 per hour overall, to stay under the host's email limit.
- **Invite an officer:** Admin > Team Access > Create new. Choose a role, then ask them to use *Forgot password* to set their own.
- **Someone leaves:** Team Access > open them > untick *Active*. They can no longer sign in.
- **Roles:** `owner` manages people and settings, `editor` edits and publishes content, `viewer` can only look (including drafts).

### Replace the starter content

The pages launch with facts from the chapter's own posters and event records. Swap in better material when you have it, in
Admin > Pages > the page > *Hero* or *Content* tab. You can add, remove and reorder items. A missing logo shows the name on a
blue tile. "Replace photo" appears if a photo is removed from the About page's main history photo or its "What we do" cards.

| What is there now | Where to edit it | Image size |
| --- | --- | --- |
| GitHub, Google Gemini and SoFi, as named on event posters (not confirmed sponsors) | Home > Sponsors | One-colour logo, transparent, about 600 px wide |
| Posters, a chapter photo and initials on the logo stacks in the large sentence | Home > Thesis sentence > each part > Logo stack | Square, 200 × 200 px or more |
| One named guest and two unnamed ones, without photos | Home > Speakers | Square portrait, 400 × 400 px or more |
| Two poster taglines | Home > Quotes | none |
| "Join the mailing list" and "Join the community chat" buttons, which point to the Contact page | Home > Hero links, and Home > Call to Action | none |
| Name tiles for ACM Garage, Hello World, Huntopia and DesignVerse | Initiatives > both Initiatives lists | Transparent, about 440 × 220 px |
| ACM Garage milestone has no photo yet (none is shown until one is added) | About > Photo with story > Timeline | 900 px wide or more |

Other photos already in place can be swapped on the same screens: the home background (Home > Hero, 1600 px wide or more) and
the photos inside the ACM letters (same tab, first nine show, landscape, 1200 px or more).

## 4. How a change reaches the website

```
pull request -> CI (lint, deploy script tests, typecheck + audit + build, integration + browser tests) -> merge to main
  -> Deploy workflow: CI again on the merged commit -> automatic deploy to STAGING -> check it
  -> run "Deploy" workflow, choose production -> CI again -> approver clicks Approve -> deploy to PRODUCTION
```

- A deploy only happens if CI passes **for that exact commit**. CI runs inside the Deploy workflow, so a push to `main`
  runs it once, not twice.
- Staging deploys itself on every merge to `main`. Production deploys only when someone runs the **Deploy** workflow
  (Actions > Deploy > Run workflow > production) and a required reviewer approves it (after CI has passed).
- A deploy uploads a dated folder under `~/apps/acm-<env>/releases/`, backs up the database (once the server
  scripts are updated, see the checklist below), switches the `current` link,
  and checks `/api/health?type=readiness`. If that check fails it **switches back automatically**. GitHub then confirms
  the server reports the new release as live and the public site is healthy.
- Database changes run at start-up from `src/migrations/`. Never hand-edit the production database.
- Workflow actions are pinned to commit SHAs (version in a comment). Dependabot opens a weekly PR to update them;
  merge it like any other change.

### Roll back

Actions > **Rollback** > Run workflow: choose the environment, and leave *release* empty to go back to the newest release
older than the live one (or paste an id from the log of a Deploy run, e.g. `20261222-101500-abc1234`). Production needs the same
approval as a deploy, and a rollback never runs at the same time as a deploy.

**A rollback does not undo database migrations.** If the release you are leaving changed the database and the older code
fails against it, restore the backup taken just before that deploy (section 6).

By hand, if GitHub is unavailable:
```
ssh mjcethosting@d17206.use2.stableserver.net
ls -1 ~/apps/acm-production/releases          # ids sort oldest first
bash ~/apps/bin/activate-release.sh ~/apps/acm-production <older-id> https://mjcet.acm.org
```

### One-time settings (repo admin)

- [x] Branch protection on `main`: pull request required, admins included, no force pushes. Required checks, exactly:
  `Typecheck, audit and build` and `Integration and end-to-end tests`.
- [ ] Also require `Lint` and `Deploy script tests` once they pass on `main` (Lint passes after the redesign's lint fix).
- [x] Secret scanning and push protection on.
- [x] Unused `OCI_*` secrets deleted.
- [ ] A second required reviewer on the `production` environment (Settings > Environments > production), and
  *Deployment branches* limited to `main` there (the workflows also refuse production from other branches).
- [ ] Install the changed server scripts and add the backup alert address to cron (`deploy/README.md`, "Install or update server scripts").
- [ ] Off-site backups running on a chapter machine (section 9).

## 5. Where things live on the server

```
~/apps/acm-production/   (and acm-staging/)
    app/        launcher (app.cjs) registered with the Node selector; tmp/restart.txt restarts the app
    current  -> releases/<id>     the live release
    releases/   last 5 releases
    shared/     .env (secrets, mode 600), media/ (uploads), logs/, .dbpass
~/apps/bin/     deploy-gate.sh, activate-release.sh, backup.sh, healthcheck.sh, backup-gate.sh
~/backups/production|staging/     nightly and pre-deploy database dumps + media archives (14 days)
```

Databases (PostgreSQL 13, reached over a unix socket): `mjcethosting_acmprd` and `mjcethosting_acmstg`.

Scheduled jobs (`crontab -l`): backups at 02:17 (staging) and 02:37 (production) UTC; health checks every 5 minutes. A failed
health check emails `webmaster@` on the second consecutive failure and again on recovery. A failed backup emails the
address given as the second argument of its cron line.

## 6. Backups and restore

- Nightly `pg_dump` plus a tarball of uploaded media, kept 14 days, each with a checksum file. Every deploy takes one
  more just before the new release goes live; if it fails, the deploy stops and the old release stays live. To undo a
  deploy's database changes, restore the dump named in that Deploy run's log (`db dump ok: db-<stamp>.dump`).
- **Off-site copy:** `deploy/pull-backups.sh` run from a machine the chapter controls (see section 9). Without it, backups
  share a disk with the website.
- **Tested restore:** a production dump was restored into a scratch schema and matched the live database (70 tables, same
  users and migrations). Restore into a *new* database, never over the live one:
  ```
  createdb ... ; pg_restore --no-owner --no-acl -d <newdb> ~/backups/production/db-<stamp>.dump
  ```
  then point `DATABASE_URL` at it in `shared/.env` and restart. Media: `tar -xzf media-<stamp>.tar.gz -C ~/apps/acm-production/shared/`.

## 7. Things that will bite you

- **The host runs LiteSpeed, not Passenger.** Its `lsnode` launcher cannot read pnpm's symlinked `node_modules`, so the repo
  uses `nodeLinker: hoisted` in `pnpm-workspace.yaml`. Do not remove it.
- **Builds are too big for the server** (about 3 GB of memory). Always build in GitHub Actions, never on the host.
- **Memory:** the app idles around 200 MB and peaks near 450 MB while resizing images. The real account limit is unknown.
  The one-time content migration uploads about 110 images at first start-up and peaked at 870 to 925 MB locally, or about
  545 MB with the environment variable `MALLOC_ARENA_MAX=2`. Set that variable in the Node selector **before** deploying it
  (setting it inside the app has no effect).
- **Email limit is 100 messages per hour.** Fine for password resets and form alerts, not for a newsletter.
- **`src/content/` and `public/seed/` are only the first version** of the pages, team, past events and images, written once by a
  migration (it skips anything officers had already changed). After that the
  database is the source of truth; editing those files does not change the live pages.
- **Logo files** in `public/` (`logo-navy.png`, `logo-white.png`, `icon-512.png`, `apple-touch-icon.png`, `favicon.ico`,
  `og-image.png`) were generated from the chapter's master logo. Regenerate all of them together if the logo changes.
- **`mjcet.hosting4.acm.org` and `www`** are redirected to `mjcet.acm.org` by rules in `public_html/.htaccess`
  (`deploy/htaccess-canonical.conf`). If the Node app is ever re-registered, re-apply them.
- **PostgreSQL 13 is end-of-life** and managed by ACM's host; we cannot upgrade it.
- **The first account created on an empty database becomes owner.** Create it immediately after any fresh deploy.
- **Staging's certificate is self-signed** until ACM fixes its parent DNS zone. Only checks against staging skip
  certificate verification; production's is always verified.
- **Changing `deploy/*.sh` does not change the server.** Server scripts are copied by hand (`deploy/README.md`).
- **A slow start-up counts as a failed deploy.** The server waits at least 5 minutes for the health check; a migration
  that takes longer (for example a large data import) is interrupted by the automatic rollback. Keep start-up migrations short.

## 8. Handing over to a new maintainer

1. Add their SSH public key to `~/.ssh/authorized_keys` on the server (cPanel > SSH Access, or an existing maintainer does it).
2. Give them GitHub admin on the repo. They become the approver for the `production` environment (Settings > Environments).
3. Share the `webmaster@` mailbox password and the cPanel login through the chapter password manager, not chat.
4. Remove the previous maintainer's key and GitHub access, then **rotate**: the cPanel password, `webmaster@` password, and
   (if they had it) the deploy keys (`github-actions-deploy-*` entries in `authorized_keys` plus the `DEPLOY_SSH_KEY` environment secrets).
5. Re-read sections 5 to 7 on the live server and fix this document where it is out of date.

## 9. Off-site backups

On a machine you control (a lab PC or a laptop that is switched on regularly):

```
ssh-keygen -t ed25519 -f ~/.ssh/acm_backup_pull -N ""        # then ask the maintainer to authorise the .pub file
./deploy/pull-backups.sh ~/acm-backups                       # add to cron or Task Scheduler, daily
```
The key can only read `~/backups/` (enforced by `deploy/backup-gate.sh`); it cannot log in or change anything.
The script exits with an error if the newest checksum does not match; check its output (or cron mail) now and then.

## 10. Open items at handover

- ACM must add DNS records for `mjcet.acm.org`: DKIM (`default._domainkey`), `www`, and fix the parent zone so AutoSSL works
  for `hosting4.acm.org`. Until then, mail from `contact@` and `outreach@` fails DKIM and `www.mjcet.acm.org` does not resolve.
- No invite emails, registration CSV export, audit log or 2FA yet.
- Content: a migration seeds pages, team and past events; replace the starter content (section 3).
- Rotate anything that was ever pasted into a chat or ticket (cPanel API token, mailbox passwords).
