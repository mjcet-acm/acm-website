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
- **Registrations:** Admin > Form Submissions (visible to editors and owners only; contains students' personal data).
- **Edit a page:** Admin > Pages > Home, About, Initiatives or Contact > edit > Publish. The `events` and `team` pages only set
  the heading of those two sections. Header, footer and social links: Admin > Globals.
- **Past events** were loaded without a start time (stored as midnight India time, so only the date shows). No registration forms.
- **Contact form:** messages are emailed to `acm@mjcollege.ac.in` (Reply goes straight to the visitor) and kept under Form Submissions.
  To change the address: Admin > Forms > Contact > Emails. Spam protection: a hidden trap field, 5 messages per visitor per
  10 minutes and 40 per hour overall, to stay under the host's email limit.
- **Invite an officer:** Admin > Team Access > Create new. Choose a role, then ask them to use *Forgot password* to set their own.
- **Someone leaves:** Team Access > open them > untick *Active*. They can no longer sign in.
- **Roles:** `owner` manages people and settings, `editor` edits and publishes content, `viewer` can only look (including drafts).

### Replace the placeholders

In Admin > Pages, open the page, then the *Hero* or *Content* tab. You can add, remove and reorder items. To find leftovers,
look on the site for "Sponsor name", "Speaker name", "Add a quote here", "Initiative name" and "Your logo". "Replace photo"
appears if a photo is removed from the About page's main history photo or its "What we do" cards.

| Placeholder | Where to edit it | Image size |
| --- | --- | --- |
| Four "Sponsor name" entries, each with "Your logo" | Home > Sponsors | One-colour logo, transparent, about 600 px wide |
| "Sponsor name" logo stack in the large sentence | Home > Thesis sentence > second part > Logo stack | Square, 200 × 200 px or more |
| Initials on the other logo stacks ("MJCET ACM", "ACM Garage", "Hello World") | Home > Thesis sentence > first and third parts > Logo stack | Square, 200 × 200 px or more |
| Four "Speaker name", "Organisation", "Year" entries (no photos) | Home > Speakers | Square portrait, 400 × 400 px or more |
| Two "Add a quote here" / "Person name" / "Role, organisation" | Home > Quotes | none |
| "Join the mailing list" and "Join the community chat" buttons, which point to the Contact page | Home > Hero links, and Home > Call to Action | none |
| "Your logo" for ACM Garage and Hello World | Initiatives > first Initiatives list | Transparent, about 440 × 220 px |
| Two "Initiative name" / "Add a short description here" under *Past projects* | Initiatives > second Initiatives list | Transparent, about 440 × 220 px |
| ACM Garage milestone has no photo yet (none is shown until one is added) | About > Photo with story > Timeline | 900 px wide or more |
| "[Event name]" cards (only when no event is published) | Publish an event in Admin > Events | Poster about 1200 px wide |

Other photos already in place can be swapped on the same screens: the home background (Home > Hero, 1600 px wide or more) and
the photos inside the ACM letters (same tab, first nine show, landscape, 1200 px or more).

## 4. How a change reaches the website

```
pull request -> CI (typecheck, security audit, build, tests) -> merge to main
   -> automatic deploy to STAGING -> check it -> run "Deploy" workflow, choose production -> approver clicks Approve
```

- Staging deploys itself on every merge to `main`. Production deploys only when someone runs the **Deploy** workflow
  (Actions > Deploy > Run workflow > production) and a required reviewer approves it.
- A deploy uploads a dated folder under `~/apps/acm-<env>/releases/`, switches the `current` link, and checks
  `/api/health?type=readiness`. If that check fails it **switches back automatically**.
- Database changes run at start-up from `src/migrations/`. Never hand-edit the production database.

### Roll back by hand
```
ssh mjcethosting@d17206.use2.stableserver.net
ls -1t ~/apps/acm-production/releases          # newest first
ln -sfn ~/apps/acm-production/releases/<older-id> ~/apps/acm-production/current && touch ~/apps/acm-production/app/tmp/restart.txt
```

## 5. Where things live on the server

```
~/apps/acm-production/   (and acm-staging/)
    app/        launcher (app.cjs) registered with the Node selector; tmp/restart.txt restarts the app
    current  -> releases/<id>     the live release
    releases/   last 5 releases
    shared/     .env (secrets, mode 600), media/ (uploads), logs/, .dbpass
~/apps/bin/     deploy-gate.sh, activate-release.sh, backup.sh, healthcheck.sh, backup-gate.sh
~/backups/production|staging/     nightly database dumps + media archives (14 days)
```

Databases (PostgreSQL 13, reached over a unix socket): `mjcethosting_acmprd` and `mjcethosting_acmstg`.

Scheduled jobs (`crontab -l`): backups at 02:17 (staging) and 02:37 (production) UTC; health checks every 5 minutes. A failed
health check emails `webmaster@` on the second consecutive failure and again on recovery.

## 6. Backups and restore

- Nightly `pg_dump` plus a tarball of uploaded media, kept 14 days, each with a checksum file.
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

## 10. Open items at handover

- ACM must add DNS records for `mjcet.acm.org`: DKIM (`default._domainkey`), `www`, and fix the parent zone so AutoSSL works
  for `hosting4.acm.org`. Until then, mail from `contact@` and `outreach@` fails DKIM and `www.mjcet.acm.org` does not resolve.
- No invite emails, registration CSV export, audit log or 2FA yet.
- Content: a migration seeds pages, team and past events; replace the placeholders (section 3).
- Rotate anything that was ever pasted into a chat or ticket (cPanel API token, mailbox passwords).
