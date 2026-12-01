import { table, note, control, code } from '../lib.mjs';

export default {
  slug: '05-Administration-and-Operations-Guide',
  number: 'BTE-DOC-05',
  title: 'Administration and Operations Guide',
  subtitle: 'Moderating the community, running the server, backups, recovery and troubleshooting',
  audience: 'Moderators, the server operator and support staff',
  sections: [
    {
      title: 'Who does what',
      html: `
${table(['Role', 'Works in', 'Responsibilities'], [
  ['Moderator', 'The web app (Admin page)', 'Review new recipes, handle reports, remove harmful content, post official recipes.'],
  ['Server operator', 'The server (command line, hosting dashboard)', 'Choose moderators and set their passwords, reset members\' passwords on request, configuration, deployments, backups and restores, monitoring, PayFast set-up and Premium support.'],
  ['Content owner (client)', 'Source files, through the development team', 'Prices, built-in recipes and foods, privacy policy text, translations review.'],
], { widths: ['20%', '28%', '52%'] })}`,
    },
    {
      title: 'Moderating the Community Kitchen',
      html: `
<h3>2.1 Signing in as a moderator</h3>
<ol>
<li>The operator has added your email address to ADMIN_EMAILS and set your password (section 4).</li>
<li>In the web app open the sign-in page and choose <strong>Moderator sign in</strong>, or sign in normally. An <strong>Admin</strong> entry appears in the side menu, with a badge counting posts waiting plus open reports.</li>
</ol>
<h3>2.2 Reviewing new recipes</h3>
<p>Every recipe a member shares waits in the queue until a moderator acts. The author sees it marked "waiting for review"; nobody else sees it.</p>
<ul>
<li><strong>Approve</strong> publishes it to the feed.</li>
<li><strong>Reject</strong> keeps it off the feed. It is kept on record, so a mistake can be undone by approving it later.</li>
<li><strong>Delete</strong> removes it and its photo for good.</li>
</ul>
<p>Suggested checks before approving: it is a real recipe; the costs are plausible; the photo is of food and contains no people's faces or personal details; there is no advertising, links or medical claims (for example "cures diabetes").</p>
<h3>2.3 Handling reports</h3>
<p>Members can report a post or a comment with a reason. The Admin page lists open reports with a summary of the content and its author. For each report: remove the comment or delete the post if it breaks the rules, then <strong>Resolve</strong> the report. Resolve without removing anything if the report is unfounded. Reporters are never shown to the people they report.</p>
<h3>2.4 Posting as a moderator</h3>
<p>Recipes posted by a moderator skip the queue and appear immediately, and moderators are not subject to the hourly posting limits. Use this for official Back To Eden recipes.</p>
${note('<p>Everything on the Admin page is checked again on the server. Hiding the page from other members is a convenience, not the protection.</p>')}`,
    },
    {
      title: 'Configuration',
      html: `
<p>The server is configured with environment variables, set in the hosting dashboard or in <code>backend/.env</code> (read by Docker Compose). Changes take effect after a restart.</p>
${table(['Variable', 'Default', 'Purpose'], [
  ['<code>ADMIN_EMAILS</code>', 'none', 'Comma-separated moderator email addresses. These addresses cannot be registered through the app.'],
  ['<code>GEMINI_API_KEY</code>', 'none', 'Google Gemini key for AI recipe ideas and machine translation. Without it both use fallbacks. Paid per use.'],
  ['<code>AI_DAILY_LIMIT</code>', '500', 'Maximum paid Gemini calls per day (UTC). Protects against runaway cost.'],
  ['<code>PAYFAST_MERCHANT_ID</code>, <code>PAYFAST_MERCHANT_KEY</code>, <code>PAYFAST_PASSPHRASE</code>', 'none', 'PayFast merchant details for Premium (from the PayFast dashboard; the passphrase is set under Settings and is required for subscriptions). Without all three, Premium shows as "not available yet". Secret: never commit or share them.'],
  ['<code>PAYFAST_MODE</code>', 'sandbox', '<code>sandbox</code> sends payments to PayFast\'s test system (no real money); <code>live</code> takes real payments.'],
  ['<code>PUBLIC_URL</code>', 'the request\'s own address', 'The app\'s public HTTPS address, for example <code>https://backtoeden.co.za</code>. PayFast returns members here and sends payment notifications to <code>PUBLIC_URL/api/billing/notify</code>, so it must be reachable from the internet.'],
  ['<code>PREMIUM_PRICE_ZAR</code>', '59', 'Monthly Premium price in rand (minimum 5). Applies to new subscriptions; existing ones keep their price.'],
  ['<code>FREE_AI_RECIPES_PER_DAY</code>', '3', 'Recipe ideas a member without Premium gets in any 24 hours. 0 makes the Leftover Assistant Premium-only.'],
  ['<code>CORS_ORIGINS</code>', 'none', 'Extra web origins allowed to call the API. Not needed when the web app is served by the same server.'],
  ['<code>TRUST_PROXY</code>', '1 on Railway; local networks elsewhere', 'How many proxies sit in front of the server, so rate limits use the visitor\'s real address.'],
  ['<code>BACKUPS</code>', 'on', 'Set to <code>off</code> to disable nightly snapshots.'],
  ['<code>BACKUP_KEEP_DAYS</code>', '7', 'Days to keep snapshots. The privacy policy promises at most 30 days; never set it higher without changing the policy.'],
  ['<code>DATA_DIR</code>', '<code>/app/data</code> in Docker', 'Where databases, photos and backups are stored.'],
  ['<code>PORT</code>', '3001', 'Port the server listens on inside the container.'],
], { widths: ['24%', '22%', '54%'] })}
${note('<p>Keep <code>GEMINI_API_KEY</code> and any other secret out of source control and out of chat messages. Set them only in the hosting dashboard or the server\'s <code>.env</code> file.</p>', 'warn')}`,
    },
    {
      title: 'Accounts and passwords',
      html: `
<h3>4.1 Making someone a moderator</h3>
<ol>
<li>Add their email to <code>ADMIN_EMAILS</code> and restart the server.</li>
<li>Set their password on the server. The command asks for the password without showing it, so it never lands in shell history:</li>
</ol>
${code(`# Docker (local or on a VPS)
docker compose exec app node dist/cli/set-password.js moderator@example.org "Moderator Name"

# Without Docker
cd backend && node dist/cli/set-password.js moderator@example.org "Moderator Name"`)}
<p>Give them the password in person or by a secure channel, and ask them to keep it private.</p>
<h3>4.2 Resetting a member's password</h3>
<p>Reset by email does not exist yet; the "Forgot password" screen tells members to contact the team. To help them:</p>
<ol>
<li>Confirm the request really comes from the account holder (for example, by replying to the email address on the account).</li>
<li>Run the same <code>set-password</code> command with their email address and choose a temporary password.</li>
<li>Send it to them through the confirmed channel. Changing a password signs the account out on every device.</li>
</ol>
<h3>4.3 Removing a moderator</h3>
<p>Remove the address from <code>ADMIN_EMAILS</code> and restart. The account becomes an ordinary member account.</p>
<h3>4.4 Premium memberships</h3>
<p><strong>Setting up PayFast (once):</strong></p>
<ol>
<li>Create a free sandbox account at <code>sandbox.payfast.co.za</code>, set a passphrase under Settings, and put its Merchant ID, Merchant Key and passphrase in the configuration with <code>PAYFAST_MODE=sandbox</code>. Do not rely on PayFast's shared test merchant (10000100): it is shared by everyone and in November 2026 it refused even PayFast's own sample.</li>
<li>Set <code>PUBLIC_URL</code> and restart. The log says "PayFast SANDBOX (test payments only)".</li>
<li>Buy Premium with a test account and PayFast's sandbox wallet; check that the Account page shows the renewal date, then cancel it.</li>
<li>Replace the details with the live account's and set <code>PAYFAST_MODE=live</code>.</li>
</ol>
<p><strong>Complimentary Premium</strong> (for the team, reviewers, competition winners):</p>
${code(`docker compose exec app node dist/cli/set-premium.js someone@example.com 30    # 30 days
docker compose exec app node dist/cli/set-premium.js someone@example.com off   # remove it`)}
<p>Paying members are not changed by this command.</p>
<p><strong>Support questions:</strong></p>
<ul>
<li><em>"I paid but I'm not Premium."</em> The confirmation from PayFast has not arrived or was rejected. Check the log for "Premium payment received" or a "PayFast notification … ignored" line giving the reason, and check that <code>PUBLIC_URL</code> is reachable. The PayFast dashboard shows every payment and its m_payment_id (it starts <code>BTE-</code>). If the payment is genuine, give complimentary Premium for the month while the cause is fixed.</li>
<li><em>Refunds</em> are made in the PayFast dashboard. They do not change the membership in the app; cancel the subscription there too (or the member cancels in the app) and, if needed, remove Premium with <code>set-premium … off</code> once it is no longer complimentary.</li>
<li><em>"I can't delete my account."</em> Deletion is refused while PayFast cannot be reached to cancel a renewing subscription. Try again later, or cancel the subscription in the PayFast dashboard first.</li>
</ul>
<h3>4.5 Requests under POPIA</h3>
<p>Members can download and delete their own data in the app (Account &amp; Privacy). If someone asks the team instead, direct them there, or have the operator act on their behalf after confirming their identity. See BTE-DOC-07.</p>`,
    },
    {
      title: 'Running the system',
      html: `
<h3>5.1 Requirements</h3>
<ul>
<li>Docker (for production and the easiest local setup), or Node.js 24 for development.</li>
<li>A persistent volume of at least 1 GB for <code>/app/data</code> (databases, photos and 7 days of backups).</li>
<li>For a public launch: HTTPS on a permanent address (a domain name). It is also required for installing the web app on phones. On Afrihost, Caddy provides it (5.5).</li>
</ul>
<h3>5.2 Start with Docker</h3>
${code(`docker build -t backtoeden .
docker compose up -d --no-build
# Web app: http://localhost:8081   API: http://localhost:8081/api/health`)}
<p class="small">On Windows, build with <code>docker build</code> and start with <code>--no-build</code> as shown: <code>docker compose up --build</code> can fail there with a permissions error in the build step.</p>
<h3>5.3 Development</h3>
${code(`cd backend && node node_modules/typescript/bin/tsc -p tsconfig.build.json
cd .. && node dev.mjs            # API on :3001 and web app on :5173
node dev.mjs mobile              # Expo for the phone app`)}
<h3>5.4 Hosting options</h3>
${table(['Option', 'Notes'], [
  ['<strong>Afrihost cloud server (chosen for launch)</strong>', 'Self-managed Ubuntu server with Docker, from about R390 a month. The kit in <code>deploy/afrihost/</code> adds HTTPS, a firewall, nightly off-volume backups and one-command updates. Steps in 5.5. Afrihost\'s shared cPanel hosting cannot run the app.'],
  ['Railway (or similar container platform)', 'Detects the root Dockerfile. Add a volume mounted at <code>/app/data</code>, set the variables, attach a domain. Needs a paid plan once the trial ends. Steps are in the README.'],
  ['Any other VPS', 'The Afrihost kit works on any Ubuntu server with Docker.'],
  ['A PC with a Cloudflare tunnel', 'What is used for demonstrations now. The address changes on every restart and the site is down when the PC is off. Not for production.'],
], { widths: ['30%', '70%'] })}
<h3>5.5 Setting up on Afrihost</h3>
<p>The full guide, with troubleshooting, is <code>deploy/afrihost/README.md</code>. In short:</p>
<ol>
<li><strong>Buy</strong>, in the client's own Afrihost account:
  <ul>
  <li>a <strong>cloud server</strong>: self-managed, Ubuntu 24.04 LTS, 1 vCPU, 2 GB RAM or more, at least 20 GB disk;</li>
  <li>a <strong>domain</strong>, for example <code>backtoeden.co.za</code>.</li>
  </ul>
  Afrihost provides the server's IP address and a root password.</li>
<li><strong>DNS:</strong> add an A record for the domain (and optionally <code>www</code>) pointing at the server's IP. Wait until <code>nslookup your-domain.co.za</code> returns that IP.</li>
<li><strong>Prepare the server</strong> (once). This installs Docker, turns on the firewall (SSH, 80 and 443 only), turns on automatic security updates, adds swap on small servers and schedules the 02:30 backup:</li>
</ol>
${code(`ssh root@<server-ip>
git clone https://github.com/SHUDUCONNECTIONS/Back-to-Eden.git /opt/backtoeden
cd /opt/backtoeden
sudo bash deploy/afrihost/setup-server.sh`)}
<ol start="4">
<li><strong>Configure:</strong> copy <code>backend/.env.example</code> to <code>backend/.env</code> and set at least <code>ADMIN_EMAILS</code> and <code>PUBLIC_URL=https://your-domain.co.za</code> (section 3). Copy <code>deploy/afrihost/.env.example</code> to <code>deploy/afrihost/.env</code> and set <code>DOMAIN</code> and <code>ACME_EMAIL</code>, the email for certificate notices.</li>
<li><strong>Start:</strong></li>
</ol>
${code(`cd /opt/backtoeden/deploy/afrihost
docker compose build        # 3-10 minutes the first time
docker compose up -d
docker compose ps           # "healthy" within a minute
docker compose exec app node dist/cli/set-password.js moderator@example.org "Moderator Name"`)}
<ol start="6">
<li><strong>Check</strong> each of these:
  <ul>
  <li><code>https://your-domain.co.za/api/health</code> returns <code>{"ok":true}</code>.</li>
  <li><code>http://</code> redirects to <code>https://</code>.</li>
  <li>The menu on a phone shows <strong>Install app</strong>.</li>
  <li>The next morning, <code>/var/backups/backtoeden</code> has a file.</li>
  </ul></li>
</ol>
${note('<p><strong>No domain yet?</strong> For testing, set <code>DOMAIN</code> to the server\'s IP written with dashes plus <code>.sslip.io</code>, for example <code>102-0-0-10.sslip.io</code>. Caddy gets a real certificate for it, and the app can be installed. Switch to the real domain before launch: change <code>DOMAIN</code> and <code>PUBLIC_URL</code>, then run <code>docker compose up -d</code>. Apps installed from the test address must be installed again from the real one.</p>')}
<p>On Afrihost, run every <code>docker compose</code> command in this guide from <code>/opt/backtoeden/deploy/afrihost</code>.</p>
<h3>5.6 Updating to a new release</h3>
<p><strong>On Afrihost:</strong> run <code>sudo /opt/backtoeden/deploy/afrihost/update.sh</code>. It takes a backup, pulls the new code from GitHub, rebuilds, restarts and waits for the health check.</p>
<p><strong>Elsewhere:</strong></p>
<ol>
<li>Take a backup (section 6.2) or confirm today's snapshot exists.</li>
<li>Build the new image and restart: <code>docker build -t backtoeden .</code> then <code>docker compose up -d --no-build</code>.</li>
<li>Check <code>/api/health</code> and sign in. Database changes are applied automatically at start-up.</li>
</ol>
<p>People who installed the web app on their phone are told "A new version of Back To Eden is ready" and tap <strong>Refresh</strong>. Nobody needs to reinstall. The phone app (Expo) is updated separately through the app stores.</p>
<h3>5.7 Monitoring</h3>
<ul>
<li><strong>Health:</strong> <code>GET /api/health</code> returns <code>{"ok":true}</code>. Docker marks the container unhealthy after three failed checks.</li>
<li><strong>Logs:</strong> <code>docker compose logs -f app</code> (on Afrihost, also <code>docker compose logs -f caddy</code> for HTTPS certificate problems). Look for "Backup failed", "AI_DAILY_LIMIT reached", "PayFast notification … ignored" and repeated 500 errors.</li>
<li><strong>Disk:</strong> watch the size of the data volume; photos are the main growth.</li>
</ul>`,
    },
    {
      title: 'Backups and recovery',
      html: `
<h3>6.1 Automatic backups</h3>
<p>Once a day the server writes a consistent copy of each database to <code>/app/data/backups/YYYY-MM-DD/</code> and deletes copies older than 7 days. A snapshot is written to a temporary folder and renamed when complete, so a half-written backup is never mistaken for a good one.</p>
<h3>6.1a Off-volume copies on Afrihost</h3>
<p><code>deploy/afrihost/backup.sh</code> runs every night at 02:30 (set up by <code>setup-server.sh</code>). It copies the newest snapshot and all community photos to <code>/var/backups/backtoeden/backtoeden-YYYY-MM-DD.tar.gz</code>, keeps 30 days of copies, and logs to <code>/var/log/backtoeden-backup.log</code>. Run it by hand any time with <code>sudo /opt/backtoeden/deploy/afrihost/backup.sh</code>.</p>
<p>That folder is still on the same server. Copy it somewhere else too: use Afrihost's server backup add-on if the plan has one, or download it regularly with <code>scp -r root@&lt;server-ip&gt;:/var/backups/backtoeden .</code></p>
${note('<p>Backups sit on the <strong>same volume</strong> as the live data. They protect against mistakes and corruption, not against losing the volume. For a production launch, also copy the backups folder off the server regularly (for example to cloud storage), and keep the off-site copies for no longer than the privacy policy allows (30 days).</p>', 'warn')}
<h3>6.2 Taking a copy now</h3>
${code(`docker compose cp app:/app/data ./eden-data-copy`)}
<h3>6.3 Restoring</h3>
<ol>
<li>Stop the server: <code>docker compose stop app</code>.</li>
<li>Copy the chosen backup's <code>.db</code> files over the live ones in <code>/app/data</code> (photos in <code>uploads/</code> are not in the snapshot; keep the current folder).</li>
<li>Delete any <code>-wal</code> and <code>-shm</code> files next to the restored databases.</li>
<li>Start the server and check the health endpoint and a sign-in.</li>
</ol>
<p>On Afrihost, the restore commands for a <code>backtoeden-YYYY-MM-DD.tar.gz</code> file are in <code>deploy/afrihost/README.md</code>, section 7.</p>
<p>Everything created after the backup is lost, and accounts deleted after it come back. If an account deleted since the backup reappears, delete it again to honour the member's request.</p>`,
    },
    {
      title: 'Content maintenance',
      html: `
${table(['Task', 'How'], [
  ['Update prices', 'Edit <code>frontend/src/data/foodDatabase.ts</code> and <code>recipes.ts</code>, then set <code>PRICES_LAST_REVIEWED</code> in <code>data/pricing.ts</code> to the month checked. Rebuild and deploy.'],
  ['Update exchange rates', 'Edit <code>frontend/src/utils/currency.ts</code> and set <code>EXCHANGE_RATES_LAST_REVIEWED</code>.'],
  ['Change the privacy policy', 'Edit <code>frontend/src/content/privacyPolicy.ts</code> and raise <code>PRIVACY_POLICY_VERSION</code> in <code>backend/src/database/auth-db.ts</code>. Every member is then asked to accept the new version.'],
  ['Fix or add translations', 'Edit <code>shared/i18n/strings/&lt;language&gt;.ts</code> (keyed by the English text). Run <code>node scripts/i18n-missing.mjs</code> to list anything missing.'],
  ['Edit the Natural Food Provision Guide', 'All text is in <code>shared/provision/guide.ts</code> (used by web and phone). Keep to the content rules in BTE-DOC-01, section 5.3. After a registered dietitian has reviewed the nutrition text, set <code>REVIEW_STATUS.reviewed</code> and change its note, then update the translations of any paragraphs that changed (<code>node scripts/i18n-missing.mjs &lt;language&gt;</code> lists them). Rebuild and deploy both apps.'],
  ['Replace a guide photograph', 'Put the new image in <code>frontend/public/images/provision/</code> with the same file name (or change <code>image</code> in the content file), update its entry in <code>PROVISION_PHOTO_CREDITS</code> and in <code>CREDITS.md</code>. Only use photos the client owns or whose licence allows it.'],
  ['Add demo data (testing only)', '<code>node scripts/seed-demo.mjs</code> against a running server. All demo accounts use @example.com.'],
], { widths: ['24%', '76%'] })}
<h3>7.1 Removing the demo data before launch</h3>
<p>Every demo account uses an <code>@example.com</code> address and the demo password set in <code>scripts/seed-demo.mjs</code>. The cleanest removal uses the app's own account deletion, which also removes photos and fasting history: sign in as each demo account and call <code>POST /api/auth/delete-account</code>, or, if the server holds no real data yet, stop it and delete the data volume to start empty.</p>`,
    },
    {
      title: 'Troubleshooting',
      html: `
${table(['Symptom', 'Likely cause', 'What to do'], [
  ['Web app shows "Failed to fetch"', 'The server is not running or not reachable.', 'Check <code>docker compose ps</code> and <code>/api/health</code>; restart the container.'],
  ['Phone app: "Could not reach the server"', 'The phone cannot reach the API address shown at the bottom of the app.', 'On a real phone, use the computer\'s Wi-Fi address, the same network, and a server listening on all interfaces; in production use the HTTPS address.'],
  ['"Too many attempts"', 'A rate limit was hit.', 'Wait 15 minutes (sign-in) or an hour (posting). Limits reset when the server restarts.'],
  ['Sign-in works but everything says "accept the updated privacy policy"', 'The policy version was raised.', 'Expected: the member accepts once.'],
  ['Admin page missing', 'Email not in ADMIN_EMAILS, or server not restarted after changing it.', 'Fix the variable and restart.'],
  ['Leftover assistant always gives the same few recipes', 'No Gemini key, or the daily limit is reached.', 'Set GEMINI_API_KEY, or wait until midnight UTC.'],
  ['Port already in use when starting Docker', 'Another program uses 8081 or 3001.', 'Change the left-hand port in <code>docker-compose.yml</code>.'],
  ['Premium card says "Premium is not available yet"', 'PayFast details are not set.', 'Set the three PAYFAST_ variables and restart (section 3).'],
  ['PayFast page says "Generated signature does not match"', 'Wrong passphrase, or the passphrase is not set on the PayFast account.', 'Copy the passphrase from PayFast Settings exactly into PAYFAST_PASSPHRASE; check sandbox details are used with PAYFAST_MODE=sandbox and live with live.'],
  ['Payments go through but Premium never switches on', 'PayFast cannot reach PUBLIC_URL, or the notification failed a check.', 'Open PUBLIC_URL/api/health from outside the network; read the "PayFast notification" lines in the log (section 4.4).'],
  ['Demo link stopped working', 'The Cloudflare quick tunnel restarted or expired.', 'Restart the tunnel and share the new address.'],
  ['Browser warns the connection is not private (Afrihost)', 'Caddy has no certificate yet: DNS does not point at the server, or ports 80/443 are closed.', 'Check <code>nslookup</code> for the domain, <code>ufw status</code> and <code>docker compose logs caddy</code>. The certificate arrives within a minute once DNS is right.'],
  ['"502 Bad Gateway" (Afrihost)', 'The app container is starting or has stopped.', '<code>docker compose ps</code>, then <code>docker compose logs --tail=100 app</code>.'],
  ['<code>docker compose build</code> ends with "killed"', 'The server ran out of memory while building.', 'Check swap with <code>free -m</code> (the set-up script adds 2 GB), or use a server with more RAM.'],
  ['No "Install app" button', 'Not on HTTPS, already installed, or a browser that cannot install apps (for example Firefox on a computer).', 'Open the https address. On iPhone use Safari: Share, then Add to Home Screen.'],
  ['Installed app still shows the old version', 'The update notice was dismissed, or the update has not been deployed.', 'Close and reopen the app, or tap Refresh when asked. Check the server is on the new release.'],
  ['"Backup failed" in the logs', 'Disk full or permissions.', 'Free space on the volume; check the container can write to <code>/app/data</code>.'],
], { widths: ['28%', '32%', '40%'] })}`,
    },
    { title: 'Document control', html: control() },
  ],
};
