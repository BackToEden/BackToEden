# Hosting Back To Eden on Afrihost

This folder runs Back To Eden on an **Afrihost cloud server** (a virtual
private server). It also works on any Ubuntu server that has Docker.

You end up with:

- the web app at `https://your-domain.co.za`, installable on phones (PWA);
- the API the phone app uses, at the same address;
- free HTTPS certificates that renew themselves (Caddy + Let's Encrypt);
- nightly backups copied off the app's data volume.

| File | What it does |
|---|---|
| `docker-compose.yml` | Runs the app and Caddy (the HTTPS web server in front of it). |
| `Caddyfile` | Caddy's settings: your domain, HTTPS, compression, upload size. |
| `.env.example` | Copy to `.env`: your domain and certificate email. |
| `setup-server.sh` | One-time server preparation: Docker, firewall, swap, backup schedule. |
| `backup.sh` | Copies the newest database snapshot and photos to `/var/backups/backtoeden`. |
| `update.sh` | Installs a new release: backup, `git pull`, rebuild, restart, health check. |

> **Why not Afrihost's ordinary web hosting?** Their shared (cPanel) hosting
> is built for PHP websites. Back To Eden needs a Node.js 24 server running
> all the time and disk space for its SQLite databases and photos. Shared
> hosting does not provide either. A cloud server does.

---

## 1. What to buy

| Item | Recommendation | Notes |
|---|---|---|
| **Cloud server** | Afrihost Cloud Hosting, **self-managed**, Linux | 1 vCPU and 2 GB RAM is enough to start. 4 GB makes updates faster. At least 20 GB disk. |
| **Operating system** | **Ubuntu 24.04 LTS** (22.04 also works) | Pick this when ordering or in the server's control panel. |
| **Domain** | A `.co.za` name, e.g. `backtoeden.co.za` | About R100 a year, from Afrihost or any registrar. Needed for HTTPS, and therefore for installing the app (section 8 covers testing without one). |

Afrihost's cloud hosting starts at about R390 a month (check current prices
on afrihost.com). The client should own both the server and the domain, in
their own Afrihost account, because hosting is part of the handover.

After ordering, Afrihost gives you:

- the server's **public IP address** (for example `102.0.0.10`);
- a **root** (or admin) **password**, or a place to add an SSH key.

## 2. Point the domain at the server

In the domain's DNS settings (Afrihost ClientZone, or your registrar), add:

| Type | Name | Value | TTL |
|---|---|---|---|
| A | `@` (the bare domain) | the server's IP | 1 hour |
| A | `www` (optional) | the server's IP | 1 hour |

To use a sub-address instead, such as `app.backtoeden.co.za`, make the A
record's name `app`.

Changes can take from a few minutes to a few hours. Check with
`nslookup your-domain.co.za`: it should answer with the server's IP. **Wait
for this before step 5.** Caddy can only get a certificate once the domain
points at the server.

## 3. Connect to the server

From Windows (PowerShell), macOS or Linux:

```bash
ssh root@102.0.0.10        # the server's IP; type the password when asked
```

Afrihost may give you a user name other than `root`. If so, use it and put
`sudo` in front of the commands below.

## 4. Prepare the server (once)

```bash
cd /opt
git clone https://github.com/SHUDUCONNECTIONS/Back-to-Eden.git backtoeden
cd /opt/backtoeden
sudo bash deploy/afrihost/setup-server.sh
```

This takes a few minutes. It:

- installs Docker;
- turns on the firewall, allowing only SSH (22) and web traffic (80, 443);
- turns on automatic security updates;
- adds a swap file on small servers, so the image can build;
- schedules `backup.sh` for 02:30 every night.

## 5. Configure and start the app

**5.1 App settings** (moderators, PayFast, AI key). Edit the file and fill it in:

```bash
cd /opt/backtoeden
cp backend/.env.example backend/.env
nano backend/.env        # Ctrl+O to save, Ctrl+X to exit
```

At minimum, set:

- `ADMIN_EMAILS`: the moderators' email addresses.
- `PUBLIC_URL=https://your-domain.co.za`, the address people will use.

The other variables are explained in the file itself and in BTE-DOC-05,
section 3. Never commit or share this file.

**5.2 Domain settings for Caddy:**

```bash
cd /opt/backtoeden/deploy/afrihost
cp .env.example .env
nano .env                # set DOMAIN=your-domain.co.za and ACME_EMAIL
```

**5.3 Build and start:**

```bash
cd /opt/backtoeden/deploy/afrihost
docker compose build         # 3-10 minutes the first time
docker compose up -d
docker compose ps            # app should become "healthy" within a minute
```

Open `https://your-domain.co.za`. The padlock should show, with the sign-in page.

**5.4 Moderator password.** Repeat this for each address in `ADMIN_EMAILS`:

```bash
docker compose exec app node dist/cli/set-password.js moderator@example.org "Moderator Name"
```

It asks for the password without showing it on screen.

## 6. Check it works

| Check | Expected |
|---|---|
| `https://your-domain.co.za/api/health` | `{"ok":true}` |
| `http://your-domain.co.za` | redirects to `https://` |
| Sign in on a phone, open the menu | an **Install app** button (Android), or on iPhone: Share → Add to Home Screen |
| Phone app (Expo build) pointed at `https://your-domain.co.za` | signs in (see the main README, "Pointing the app at your backend") |
| PayFast (if set up) | follow BTE-DOC-05, section 4.4 |
| After 02:30 the next day: `ls /var/backups/backtoeden` | a `backtoeden-YYYY-MM-DD.tar.gz` file |

## 7. Running it day to day

**Update to a new release** (after changes are pushed to GitHub):

```bash
sudo /opt/backtoeden/deploy/afrihost/update.sh
```

The update script takes a backup, pulls the new code, rebuilds, restarts and
checks health. People who have the app installed see "A new version of Back
To Eden is ready" and tap **Refresh**. They don't need to reinstall anything.

**Useful commands** (run inside `/opt/backtoeden/deploy/afrihost`):

```bash
docker compose ps                     # is it running and healthy?
docker compose logs -f app            # app log (Ctrl+C to stop following)
docker compose logs -f caddy          # HTTPS / certificate log
docker compose restart app            # restart after changing backend/.env
df -h                                 # disk space
```

**Backups.** There are three layers. Keep all three.

1. The app writes a database snapshot inside its volume every night and keeps
   7 days of them (`BACKUP_KEEP_DAYS`).
2. `backup.sh` copies the newest snapshot, plus all community photos, to
   `/var/backups/backtoeden` every night and keeps 30 days of copies.
3. **Copy off the server.** Something outside the server must hold a copy,
   or losing the server loses everything. Choose one:
   - Afrihost's server backup or snapshot add-on, if your plan offers it.
   - Download the folder regularly from your own computer:
     `scp -r root@102.0.0.10:/var/backups/backtoeden ./backtoeden-backups`

   Keep off-site copies for no more than 30 days. The privacy policy promises
   that deleted accounts leave backups within 30 days.

**Restore** a backup:

```bash
cd /opt/backtoeden/deploy/afrihost
mkdir -p /tmp/restore && tar -xzf /var/backups/backtoeden/backtoeden-2026-12-01.tar.gz -C /tmp/restore
docker compose stop app
docker compose cp /tmp/restore/backups/2026-12-01/. app:/app/data/
docker compose cp /tmp/restore/uploads/. app:/app/data/uploads/
docker compose run --rm --no-deps --entrypoint sh app -c 'rm -f /app/data/*.db-wal /app/data/*.db-shm'
docker compose start app
```

Then sign in and check. Everything created after the backup is lost.
Accounts deleted after the backup come back, so delete those again (BTE-DOC-05, section 6.3).

## 8. No domain yet?

HTTPS, and therefore installing the app, needs a name rather than a bare IP
address. Until a domain is bought, you can test with **sslip.io**, a free
service that turns an IP address into a name:

```
DOMAIN=102-0-0-10.sslip.io        # the server's IP, with dashes instead of dots
```

Caddy gets a real certificate for that name. The app works and can be
installed on phones.

This is for testing only:

- The address looks technical.
- It is shared with many other users of sslip.io.
- It changes if the server's IP changes.

When the real domain is ready:

1. Add its DNS records (section 2).
2. Change `DOMAIN` in `deploy/afrihost/.env`.
3. Change `PUBLIC_URL` in `backend/.env`.
4. Run `docker compose up -d`.

Apps installed from the test address are separate, so install again from the
real one.

## 9. Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Browser says the connection is not private | Caddy could not get a certificate yet | `docker compose logs caddy`. Usually DNS does not point at the server yet, or ports 80/443 are blocked. Check with `nslookup` and `ufw status`. |
| `docker compose build` stops with "killed" | Not enough memory | The setup script adds swap. Check with `free -m`, or use a server with more RAM. |
| Site down after a reboot | Docker not started | `systemctl status docker`. The containers restart on their own (`restart: unless-stopped`). |
| "502 Bad Gateway" | The app container is starting or has crashed | `docker compose ps`, then `docker compose logs --tail=100 app`. |
| No **Install app** button | Not on HTTPS, already installed, or the browser cannot install apps (e.g. Firefox on a computer) | Use `https://`. On iPhone use Safari: Share → Add to Home Screen. |
| Phones keep showing an old version | The update was not installed, or the notice was dismissed | Run `update.sh`. Closing and reopening the app also loads the new version. |
| Sign-in rate limit hits everyone at once | Real visitor IPs are not reaching the app | Leave `TRUST_PROXY` as set in `docker-compose.yml`, and do not put another proxy in front without updating it. |

More detail on configuration, moderation, monitoring and recovery is in
**BTE-DOC-05 Administration and Operations Guide** (in `docs/`).
