import { table, note, control, code } from '../lib.mjs';

const done = '<span class="tag done">Done</span>';
const part = '<span class="tag open">Partly</span>';
const gap = '<span class="tag gap">Not started</span>';

export default {
  slug: '09-Project-Status-and-Handover',
  number: 'BTE-DOC-09',
  title: 'Project Status and Handover',
  subtitle: 'What has been delivered, what remains before launch, and how to take the project forward',
  audience: 'Client, project sponsor, and any team taking over development',
  sections: [
    {
      title: 'Summary',
      html: `
<p>Back To Eden is <strong>feature-complete for a pilot</strong>: the web app, server and phone app work end to end, with real accounts, moderation, privacy controls, a paid Premium membership through PayFast, the Natural Food Provision Guide and all eleven languages. The web app can be installed on phones as a progressive web app. It currently runs on a development PC for demonstrations. Production hosting on an Afrihost cloud server is prepared and tested.</p>
<p>Four things stand between the product and real users, and all of them need the client:</p>
<ol>
<li>Complete the privacy policy details and register the Information Officer.</li>
<li>Buy the Afrihost cloud server and a domain name; the team then sets it up with the ready-made kit (BTE-DOC-05, section 5.5).</li>
<li>Remove the demonstration data.</li>
<li>Run the acceptance tests and sign off.</li>
</ol>
<p>Before the Natural Food Provision Guide goes to the public, a registered dietitian should review its nutrition content.</p>
<p>Before Premium can take money, the client also needs a PayFast merchant account (a sandbox account first, to test).</p>
${note('<p>Native-speaker review of the translations and publishing the phone app to the app stores are strongly recommended, but a web-only pilot in English could start without them.</p>')}`,
    },
    {
      title: 'Feature status',
      html: `
${table(['Area', 'Status', 'Notes'], [
  ['Accounts: sign-up, sign-in, sessions, sign-out', done, 'Secure hashing, 30-day sessions, rate limits. No email verification or reset by email yet.'],
  ['Budget planner and currencies', done, 'Prices are labelled estimates.'],
  ['Ingredient shelf and personal filters', done, '17 foods, including 100% whole-grain mabele; servings and nutrition recalculated; dietary needs and allergies replace blood type; cost per serving. Awaiting dietitian review.'],
  ['Natural Food Provision Guide (web and phone)', part, 'Simplified layout: four learning areas with optional "Learn more". 50 food cards with photos, meal finder (27 meals), swaps, label reading, processing, cooking temperatures. Web layout awaiting the client\'s approval of the demonstration; phone app still has the earlier layout. Awaiting dietitian review.'],
  ['Built-in recipes', done, '5 costed recipes; totals worked out from the ingredients; mabele replaces maize pap.'],
  ['Leftover assistant', part, 'Works with built-in fallbacks; AI suggestions need a Gemini key.'],
  ['Grocery list with cross-device sync and QR code', done, 'Stored on the server; lists expire after 90 days idle.'],
  ['Community Kitchen: feed, posts with photos, likes, comments, reports', done, ''],
  ['Moderation: review queue, reports, removal', done, ''],
  ['Fasting Journey: timer, history, education, safety', done, 'Final review: only 12:12, 14:10 and 16:8; no streaks or rewards; safety shown before the timer. Schedules await professional review.'],
  ['Privacy: consent, policy versions, data download, account deletion', done, 'Policy placeholders to complete.'],
  ['Premium membership (PayFast subscription)', part, 'Built and tested against a stand-in for PayFast: buy, confirm, cancel, complimentary Premium, free daily limit. Needs the client\'s PayFast account to switch on.'],
  ['Installable web app (PWA)', done, 'Install from the browser (Android button; iPhone Share, then Add to Home Screen), full-screen icon, opens offline with built-in content, update notice. Needs HTTPS, so it works on the production address. Tested in a browser; still to try on real phones (UAT-34 to 37).'],
  ['Eleven languages, web', done, 'All 1,761 strings in each language, including the guide paragraphs; needs native-speaker review, and re-translation of anything the dietitian changes.'],
  ['Phone app: feed, Food Guide, fasting, account, languages', part, 'Builds and type-checks; not yet tested on a physical phone or published.'],
  ['Automated tests', done, '34 tests, all passing.'],
  ['Docker packaging and nightly backups', done, ''],
  ['Production hosting', part, 'Afrihost cloud server chosen. Deployment kit (<code>deploy/afrihost/</code>: Docker Compose, Caddy HTTPS, firewall, nightly off-volume backups, update script, guide) is ready and tested locally. Waiting for the client to buy the server and a domain.'],
  ['Email service (verification, reset)', gap, 'Next release.'],
], { widths: ['42%', '14%', '44%'] })}`,
    },
    {
      title: 'Work completed in this phase',
      html: `
${table(['Item', 'What changed'], [
  ['Real sign-in', 'Replaced an unverified "who you say you are" header scheme with passwords, hashed session tokens and a server-wide access guard. Moderators are set on the server.'],
  ['Grocery lists in a database', 'Lists moved from server memory (lost on restart) to SQLite, with validation and expiry.'],
  ['POPIA', 'Consent at sign-up, versioned privacy policy, data download, full account deletion including photos, backup retention.'],
  ['Production packaging', 'Single Docker image serving the API and web app, health checks, security headers, nightly backups.'],
  ['Automated tests', '33 end-to-end API tests covering accounts, community, privacy, Premium payments and platform, plus a schema check.'],
  ['Premium membership', 'Monthly PayFast subscription (R59 by default) with verified payment notifications, cancellation, complimentary Premium from the server, a free daily allowance of AI recipe ideas, and translations in all ten languages.'],
  ['Natural Food Provision Guide', 'New educational section on the web and phone, from the client\'s brief: Knowledge, Understanding, Wisdom; "Know what you eat before you eat it"; 50 food cards in four groups with photos, including game, mopane worms, wild greens and indigenous fruits; What can I make?; processed-food swaps; label reading; the biblical foundation as a slideshow on every page. Nothing existing was removed.'],
  ['Client refinements (27 November 2026)', 'Blood type filter replaced by dietary needs and allergies; serving basis and recalculated nutrition on every shelf card; foods in several categories; cost per serving and sorting; "what it does for you"; health groupings qualified; overclaiming text rewritten; food-processing education; cooking temperatures; liver, sorghum and recipe-yield corrections.'],
  ['Final prototype review (30 November 2026)', 'The client\'s action list, item by item (see the developer confirmation copy of the list): Food Guide simplified into four learning areas with optional "Learn more"; whole-grain and processing lessons; label wording, maltodextrin, additives and separate salt and sodium values with source; fasting wording, safety before the timer, only 12:12, 14:10 and 16:8, no streaks or long-fast rewards; mabele instead of maize meal in recipes, leftover assistant and grocery list; recipe and leftover costs added up from ingredients; household sizes 1 to 5 plus custom, budget disclaimer and household per day; Community Kitchen welcome and guidelines; all new text translated.'],
  ['Version control', 'All source code committed and pushed to GitHub (SHUDUCONNECTIONS/Back-to-Eden).'],
  ['Clean-up', 'Legacy folders moved to <code>_archive/</code> (kept, not deleted).'],
  ['Honest pricing', 'Prices and exchange rates labelled as estimates, with a review date shown only once someone checks them.'],
  ['Phone app', 'Upgraded to Expo SDK 58; secure session storage; account deletion; consent flow.'],
  ['Translations', 'Every web and phone string in all ten languages; dictionaries shared by web and phone; downloaded per language.'],
  ['Grocery QR code', 'Replaced a placeholder image with a real, scannable QR code.'],
  ['Installable web app (1 December 2026)', 'Progressive web app: manifest and app icons, a service worker that stores the app (never personal data) so it opens offline, Install app button with iPhone instructions, "new version" notice, translated into all ten languages.'],
  ['Afrihost hosting kit (1 December 2026)', 'Everything needed to run the product on an Afrihost cloud server: Caddy for automatic HTTPS, server set-up script (Docker, firewall, security updates, swap), nightly backup and update scripts, and a step-by-step guide (<code>deploy/afrihost/README.md</code>, BTE-DOC-05 section 5.5).'],
  ['Documentation', 'This set of nine documents (BTE-DOC-01 to 09).'],
], { widths: ['24%', '76%'] })}`,
    },
    {
      title: 'Launch readiness checklist',
      html: `
${table(['#', 'Task', 'Owner', 'Blocks launch?'], [
  ['1', 'Complete privacy policy placeholders', 'Client', 'Yes'],
  ['2', 'Register the Information Officer with the Information Regulator', 'Client', 'Yes'],
  ['3', 'Buy an Afrihost cloud server (self-managed, Ubuntu 24.04, 2 GB RAM or more) and a domain name in the client\'s own account; point the domain at the server; the team runs the set-up (BTE-DOC-05, section 5.5)', 'Client and team', 'Yes'],
  ['4', 'Set ADMIN_EMAILS and moderator passwords on the production server', 'Team', 'Yes'],
  ['5', 'Remove demonstration data', 'Team', 'Yes'],
  ['6', 'Run the user acceptance tests (BTE-DOC-08) and sign off', 'Client', 'Yes'],
  ['7', 'PayFast: test with a sandbox account, then enter the live merchant details (BTE-DOC-05, section 4.4)', 'Client and team', 'Before charging'],
  ['8', 'Set up off-site backup copies: the nightly copy in <code>/var/backups/backtoeden</code> must also leave the server (Afrihost backup add-on or regular download)', 'Team', 'Recommended'],
  ['9', 'Native-speaker review of translations', 'Client', 'Recommended'],
  ['10', 'Confirm prices against current shop prices; set the review date', 'Client', 'Recommended'],
  ['11', 'Test the phone app on Android and iPhone devices', 'Team', 'For the phone launch'],
  ['12', 'Publish the phone app (Google Play US$25 once; Apple US$99 a year)', 'Client', 'For the phone launch'],
  ['13', 'Decide on a Gemini key (cost per use, capped daily). Premium\'s main benefit relies on it.', 'Client', 'Before charging'],
  ['14', 'Decide the Premium price and what it unlocks', 'Client', 'Before charging'],
  ['15', 'Registered dietitian reviews the Natural Food Provision Guide; then translate its longer paragraphs', 'Client', 'Yes, for the guide'],
  ['17', 'Registered dietitian reviews the shelf servings and nutrient values, the health groupings, the liver portion and the cooking temperatures', 'Client', 'Yes'],
  ['16', 'Replace stand-in guide photographs with the client\'s own, if wanted', 'Client', 'Recommended'],
  ['18', 'Approve the simplified Food Guide layout; then apply it to the Ingredient Shelf cards and the phone app', 'Client and team', 'Recommended'],
  ['19', 'A health professional reviews the fasting schedules (12:12, 14:10, 16:8) and safety text', 'Client', 'Yes, for fasting'],
  ['20', 'Install the web app on an Android phone and an iPhone and run UAT-34 to UAT-38', 'Client and team', 'Recommended'],
], { widths: ['5%', '59%', '18%', '18%'] })}`,
    },
    {
      title: 'Recommended roadmap',
      html: `
${table(['Release', 'Scope', 'Relative size'], [
  ['Pilot launch', 'Checklist items 1 to 8; web app only; English plus reviewed languages.', 'Small'],
  ['1.1', 'Email service: verification at sign-up and password reset by email. Post editing. Phone app published to stores.', 'Medium'],
  ['1.2', 'Budget planner and grocery list in the phone app; the grocery list kept on the device for shops without signal (the installed web app already opens offline).', 'Medium'],
  ['1.3', 'Price review tooling for the content owner (edit prices without a developer).', 'Medium'],
  ['Scale', 'Move to PostgreSQL and object storage for photos when usage needs more than one server (BTE-DOC-02, section 9).', 'Large'],
], { widths: ['16%', '64%', '20%'] })}`,
    },
    {
      title: 'Handover information',
      html: `
<h3>6.1 Source code</h3>
${table(['Item', 'Location'], [
  ['Repository', 'GitHub: <code>SHUDUCONNECTIONS/Back-to-Eden</code>, branch <code>main</code>'],
  ['Project folder', '<code>D:\\BackToEden\\BackToEden</code> on the development PC'],
  ['Server', '<code>backend/</code>'],
  ['Database schema (generated)', '<code>backend/schema.sql</code>'],
  ['Web app', '<code>frontend/</code>'],
  ['Phone app', '<code>mobile/</code>'],
  ['Shared types and translations', '<code>shared/</code>'],
  ['Production hosting kit (Afrihost)', '<code>deploy/afrihost/</code>; guide in its <code>README.md</code>'],
  ['Developer guide', '<code>README.md</code> (setup, commands, configuration, deployment)'],
  ['Documentation (PDF) and its source', '<code>docs/</code>; rebuild with <code>node docs/source/build.mjs</code>'],
  ['Archived legacy code', '<code>D:\\BackToEden\\_archive\\</code> (not used by the product; kept for reference)'],
], { widths: ['32%', '68%'] })}
${note('<p><strong>Version control:</strong> the code is on GitHub. The repository is currently <strong>public</strong>; it contains no secrets, but the client may prefer to make it private or transfer it to their own organisation.</p>')}
<h3>6.2 Accounts and secrets</h3>
<ul>
<li>No third-party accounts are required to run the product. Needed for launch: an Afrihost account with the cloud server and the domain, in the client\'s name. Optional: PayFast merchant account (for Premium), Google AI Studio (Gemini key), Apple and Google developer accounts.</li>
<li>Secrets (moderator passwords, Gemini key, PayFast merchant key and passphrase) are never stored in the source code. They are set on the server (BTE-DOC-05). Hand them over in person or through a password manager, never by chat or email.</li>
<li>Demonstration accounts all use <code>@example.com</code>; their shared password is in <code>scripts/seed-demo.mjs</code>.</li>
</ul>
<h3>6.3 Everyday commands</h3>
${code(`node dev.mjs                          # run server + web app for development
cd backend && npm test                # automated tests
docker build -t backtoeden .          # production image
docker compose up -d --no-build       # run it (http://localhost:8081)
node scripts/i18n-missing.mjs         # translation coverage
node docs/source/build.mjs            # rebuild these PDFs`)}`,
    },
    {
      title: 'Documentation set',
      html: `
${table(['No.', 'Document', 'For'], [
  ['BTE-DOC-01', 'Functional Specification', 'Client, product owner, testers'],
  ['BTE-DOC-02', 'Technical Architecture', 'Developers, technical reviewers'],
  ['BTE-DOC-03', 'Data Model and ERDs', 'Developers, database and privacy reviewers'],
  ['BTE-DOC-04', 'API Reference', 'Developers'],
  ['BTE-DOC-05', 'Administration and Operations Guide', 'Moderators, server operator, support'],
  ['BTE-DOC-06', 'User Guide', 'App users, support staff'],
  ['BTE-DOC-07', 'Privacy and POPIA Compliance', 'Client, Information Officer, legal'],
  ['BTE-DOC-08', 'Test Plan and Test Report', 'Acceptance testers, QA'],
  ['BTE-DOC-09', 'Project Status and Handover', 'Client, sponsor, future team'],
], { widths: ['18%', '42%', '40%'] })}`,
    },
    { title: 'Document control', html: control() },
  ],
};
