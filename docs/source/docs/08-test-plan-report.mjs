import { table, note, control, code } from '../lib.mjs';

const pass = '<span class="tag done">Pass</span>';
const todo = '<span class="tag open">To run</span>';

const auto = [
  ['auth', 'registration requires accepting the privacy policy', 'FR-AUTH-02'],
  ['auth', 'registration validates email and password length', 'FR-AUTH-01'],
  ['auth', 'moderator addresses cannot be registered from the web', 'FR-AUTH-04'],
  ['auth', 'an email can only be registered once', 'FR-AUTH-03'],
  ['auth', 'sign-in gives a token; wrong password and unknown email look the same', 'FR-AUTH-05'],
  ['auth', 'the old identity headers are ignored', 'Security'],
  ['auth', 'a made-up token is rejected', 'Security'],
  ['auth', 'signing out kills the token', 'FR-AUTH-08'],
  ['auth', 'the moderator signs in with the server-set password and is an admin', 'FR-AUTH-04, FR-MOD-06'],
  ['auth', 'repeated wrong passwords lock that account only', 'FR-AUTH-06'],
  ['billing', 'without PayFast settings Premium is shown as unavailable and cannot be bought', 'FR-PREM-11'],
  ['billing', 'free accounts get a daily allowance of recipe ideas; moderators do not run out', 'FR-AI-05'],
  ['billing', 'checkout returns a correctly signed PayFast subscription form', 'FR-PREM-02'],
  ['billing', 'a confirmed payment turns Premium on for a month, counted once', 'FR-PREM-03, FR-PREM-13'],
  ['billing', 'forged, mis-signed, underpaid or foreign notifications are ignored', 'FR-PREM-12'],
  ['billing', 'cancelling stops renewal at PayFast but keeps Premium until the paid-up date', 'FR-PREM-06'],
  ['billing', 'deleting an account cancels its subscription first, and refuses if PayFast is unreachable', 'FR-PRIV-03'],
  ['billing', 'complimentary Premium can be granted from the server', 'FR-PREM-09'],
  ['community', 'guests can browse but not post', 'FR-COM-01, roles'],
  ['community', 'a new post waits for review, and only its author sees it', 'FR-COM-07'],
  ['community', 'only the moderator can see and approve the queue', 'FR-MOD-01, FR-MOD-02'],
  ['community', 'people can only delete their own posts and comments', 'FR-COM-04, FR-COM-08'],
  ['community', 'likes toggle on and off', 'FR-COM-03'],
  ['community', 'posting is capped at 10 an hour per person', 'FR-COM-10'],
  ['platform', 'health check answers', 'NFR availability'],
  ['platform', 'security headers are set and CORS is closed by default', 'NFR security'],
  ['platform', 'grocery lists: junk is cleaned, create never overwrites, bad codes are refused', 'FR-GROC-07, FR-GROC-08'],
  ['platform', 'grocery lists survive a server restart', 'FR-GROC-04'],
  ['platform', 'AI: recipe ideas need an account; translation only accepts real languages', 'FR-AI-01, FR-LANG-04'],
  ['privacy', 'fasting history is private to each account', 'FR-FAST-07'],
  ['privacy', 'an account that has not accepted the current policy is held at the door', 'FR-AUTH-10'],
  ['privacy', 'download my data contains everything, without the password hash', 'FR-PRIV-02'],
  ['privacy', 'deleting an account erases every trace, including photo files', 'FR-PRIV-03'],
  ['schema', 'schema.sql matches the schema the code creates', 'Data model (BTE-DOC-03)'],
];

const uat = [
  ['UAT-01', 'FR-AUTH-01/02', 'Sign up with a new email, ticking the consent box.', 'Account created; you are signed in and see the Community Kitchen.'],
  ['UAT-02', 'FR-AUTH-02', 'Try to sign up without ticking the consent box.', 'Account is not created; a message asks you to accept the policy.'],
  ['UAT-03', 'FR-AUTH-05/06', 'Sign in with a wrong password 9 times.', 'Same "do not match" message each time, then "too many attempts".'],
  ['UAT-04', 'FR-AUTH-09', 'Sign in, close the browser, reopen the app.', 'Still signed in.'],
  ['UAT-05', 'FR-BUD-01/04', 'Choose a preset budget, then switch currency to USD.', 'Totals update; prices shown in dollars and labelled as estimates.'],
  ['UAT-06', 'FR-SHELF-05/06', 'On the Ingredient Shelf choose "Diabetes", then "Plant-based" and "Gluten-free".', 'Matching foods with the qualified reasoning; no blood type filter; allergen reminder shown; oats and curry powder hidden under gluten-free.'],
  ['UAT-07', 'FR-REC-03', 'Open a recipe and tap Add All To Grocery List.', 'Ingredients appear on the grocery list; the menu count goes up.'],
  ['UAT-08', 'FR-AI-01/03', 'In Leftover Assistant tick three ingredients and ask for a recipe.', 'A recipe with costs and steps appears (a built-in one while no Gemini key is set).'],
  ['UAT-09', 'FR-GROC-04/05', 'Open the grocery list QR code and scan it with a phone. Tick an item on the phone.', 'Same list on the phone; the tick appears on the computer.'],
  ['UAT-10', 'FR-COM-05/06/07', 'As a member, share a recipe with a photo.', 'It appears for you marked "Waiting for review"; another member does not see it.'],
  ['UAT-11', 'FR-MOD-02', 'As a moderator, approve that recipe on the Admin page.', 'It appears on everyone\'s feed.'],
  ['UAT-12', 'FR-COM-03/04', 'Like, mark cooked, and comment on a recipe; then undo the like.', 'Counts update; undoing removes the like.'],
  ['UAT-13', 'FR-COM-09, FR-MOD-04', 'Report a comment; as a moderator remove it and resolve the report.', 'The report appears on the Admin page; after removal the comment is gone.'],
  ['UAT-14', 'FR-FAST-01/02/03', 'Start a 16:8 fast backdated 2 hours.', 'Timer shows about 2 hours elapsed; eat-at time is 14 hours away.'],
  ['UAT-15', 'FR-FAST-04/06', 'End the fast.', 'It appears in recent fasts; totals update.'],
  ['UAT-16', 'FR-LANG-01/03', 'Switch the language to Xitsonga and visit every page.', 'All interface text and content is in Xitsonga; privacy policy stays English.'],
  ['UAT-22', 'FR-PREM-01/02/03', 'With PayFast sandbox details set: on Account &amp; Privacy tap Get Premium and pay with the sandbox wallet.', 'PayFast\'s page opens; after paying you return to the Account page and within a minute the card shows Premium and a renewal date a month away.'],
  ['UAT-23', 'FR-AI-05', 'As a member without Premium, ask the Leftover Assistant for 4 recipes in a row; then repeat as a Premium member.', 'The 4th request shows the free-limit message with See Premium; as Premium all 4 work.'],
  ['UAT-24', 'FR-PREM-06/07', 'Cancel the membership, then renew it.', 'Cancel asks to confirm; card shows when Premium ends; the subscription shows as cancelled in the PayFast dashboard; renewing goes to PayFast again.'],
  ['UAT-25', 'FR-PREM-10', 'In the phone app, open Account as a Premium member.', 'Shows the renewal or end date; no way to buy.'],
  ['UAT-26', 'FR-GUIDE-01/02/03/04', 'Open Natural Food Provision Guide from the menu. Choose each group A to D and open two cards in each.', 'The message, framework and notice show; each card has a photo, nutritional benefits, why it matters, practical use and food wisdom.'],
  ['UAT-27', 'FR-GUIDE-05/06', 'In What can I make?, tick chicken livers, spinach, eggs and natural peanuts. Add a missing ingredient from a meal one ingredient away.', 'Meals you can make now are listed first; the ingredient appears on the grocery list and its button shows it was added.'],
  ['UAT-28', 'FR-GUIDE-07/08/09', 'Open Instead of..., Read the label, then Our foundation.', 'Six swaps with reasons, six label tips. Our foundation is the first thing in the guide, open, with all three verses.'],
  ['UAT-32', 'FR-SHELF-02/03/08/09', 'On the shelf, read the dried beans card; choose Staples; choose nutrient focus Fibre; sort by lowest cost per serving; tap Learn more.', 'The card states its serving (60 g dry) with nutrition for it; beans also show under Staples; fibre shows beans, lentils, oats, sweet potatoes and butternut; cheapest per serving first; the guide opens on the dried beans card.'],
  ['UAT-33', 'FR-GUIDE-13/14', 'In the guide open How food is processed and Cook safely; open the mabele and chicken livers cards.', 'Grain diagram and sections show; mabele card explains whole-grain versus refined and instant, gluten and fermentation safety; liver card gives the pregnancy warning and 75 °C.'],
  ['UAT-31', 'FR-GUIDE-09', 'Open the sign-in screen, then several pages on the web and every tab in the phone app. Wait 10 seconds; use the arrows, the dots and (on a phone) a swipe.', 'The foundation banner is on the sign-in screen and at the top of every page and screen, cycles through the three verses, and the dots choose a verse; the footer lists the three references.'],
  ['UAT-29', 'FR-GUIDE-11', 'Switch to isiZulu and to one other language and open the guide, on the web and in the phone app\'s Food Guide tab.', 'Titles, names, nutrients and buttons are translated; longer paragraphs show in English (expected until the dietitian review).'],
  ['UAT-30', 'FR-GUIDE-10, 5.3', 'A registered dietitian reads every food card, swap and label tip.', 'Content confirmed or corrections listed; no cure or prevention claims.'],
  ['UAT-17', 'FR-PRIV-02', 'Download my data.', 'A JSON file with account, recipes, comments, likes, reports and fasts; no password.'],
  ['UAT-18', 'FR-PRIV-03', 'Delete the account (password + DELETE).', 'Signed out; signing in again fails; your recipes are gone from the feed.'],
  ['UAT-19', 'Phone app', 'Install the phone app build, sign in, like a recipe, start and end a fast, change language.', 'All work; language is remembered after closing the app.'],
  ['UAT-20', 'FR-PRIV-04', 'In the phone app, delete an account.', 'Account deleted; app returns to sign-in.'],
  ['UAT-34', 'FR-PWA-01/02', 'On an Android phone open the HTTPS address in Chrome, sign in, open the menu and tap Install app, then Install.', 'The Back To Eden icon appears on the home screen; it opens full screen without the address bar.'],
  ['UAT-35', 'FR-PWA-01', 'On an iPhone open the address in Safari, open the menu and tap Install app; follow the steps (Share, Add to Home Screen).', 'The steps are shown; the icon appears on the home screen and opens full screen.'],
  ['UAT-36', 'FR-PWA-03/04', 'Open the installed app once while online. Switch on flight mode and open it again; visit the Food Guide, Ingredient Shelf, recipes and Budget Planner, then the Community Kitchen.', 'The app opens; the four built-in parts work; the Community Kitchen says "You are offline" and shows no other member\'s data.'],
  ['UAT-37', 'FR-PWA-05', 'With the app open, have the team deploy a new release. Wait up to an hour, or close and reopen the app.', '"A new version of Back To Eden is ready" appears; Refresh loads the new version. Later hides the message.'],
  ['UAT-38', 'BTE-DOC-05 5.5', 'On the Afrihost server, after set-up: open http:// and https:// addresses, /api/health, and check /var/backups/backtoeden the next morning.', 'http redirects to https with a valid padlock; health answers {"ok":true}; a backup file exists.'],
  ['UAT-21', 'NFR compatibility', 'Repeat UAT-01, 09 and 14 on an Android phone browser and an iPhone (Safari).', 'Works and is readable at phone width.'],
];

export default {
  slug: '08-Test-Plan-and-Report',
  number: 'BTE-DOC-08',
  title: 'Test Plan and Test Report',
  subtitle: 'How Back To Eden is tested, the results of the automated tests, and the acceptance tests for the client',
  audience: 'Client acceptance testers, QA, developers',
  sections: [
    {
      title: 'Test approach',
      html: `
${table(['Level', 'What', 'How', 'When'], [
  ['Automated API tests', 'Accounts, sessions, moderation, community rules, privacy rights, Premium payments (against a stand-in for PayFast), grocery sync, security headers. The Food Guide has no server part and is covered by the browser test.', '34 tests (node:test) that start the real compiled server with an empty data folder and call it over HTTP, as the apps do', 'Every change: <code>cd backend &amp;&amp; npm test</code>'],
  ['Static checks', 'Type errors in server, web and phone code', 'TypeScript compiler (<code>tsc --noEmit</code>) for each app', 'Every change'],
  ['Build checks', 'The web app and the phone app bundle successfully', '<code>npm run build</code> (web); <code>expo export</code> (phone); <code>docker build</code>', 'Before each release'],
  ['Translation coverage', 'Every interface and content string has a translation in all ten languages', '<code>node scripts/i18n-missing.mjs</code>', 'When text changes'],
  ['Browser test of the Food Guide', 'Real browser and built web app: the foundation banner on the sign-in screen and every page, opening the guide, food cards and card dialog, category filters, meal finder, adding a missing ingredient to the grocery list, swaps, label tips, foundation panel, isiZulu at phone width', 'Script driving headless Edge, with screenshots checked by eye', 'When the guide changes'],
  ['Browser test of the installable app', 'Real browser and production build: manifest and icons, installability (the browser\'s own check), service worker registration and control, offline start signed out and signed in, the four built-in parts offline, the Install app button (Android) and the iPhone steps', 'Script driving headless Edge over the DevTools protocol, with screenshots checked by eye', 'When the app shell or caching changes'],
  ['Deployment kit test', 'The Afrihost Docker Compose set-up: Caddy in front of the app with HTTPS, http to https redirect, headers through the proxy, the backup script', 'Run on the development PC with a local certificate (<code>DOMAIN=localhost</code>); scripts checked with ShellCheck; Caddyfile checked with <code>caddy validate</code>', 'When <code>deploy/</code> changes'],
  ['Browser test of Premium', 'Real browser, real server and built web app, with a stand-in PayFast: free card, free limit, pay, return, Premium on, cancel, isiZulu at phone width', 'Script driving headless Edge, with screenshots checked by eye', 'When payment screens change'],
  ['End-to-end seeding', 'The full flow through the real API: register, post with photo, approve, react, comment, report, fast, grocery list', '<code>node scripts/seed-demo.mjs</code> against a running server', 'Before demonstrations'],
  ['User acceptance tests', 'The product from a person\'s point of view, on real devices', 'Scripted scenarios in section 4, run by the client', 'Before sign-off'],
], { widths: ['18%', '30%', '34%', '18%'], cls: 'compact' })}`,
    },
    {
      title: 'Test environment',
      html: `
${table(['Item', 'Value'], [
  ['Date of the results below', '1 December 2026 (Premium and Food Guide browser tests: 27 November 2026)'],
  ['Server', 'Node.js 24.21, NestJS 11, compiled from <code>backend/src</code>'],
  ['Data', 'A new temporary data folder per test file; never the real data'],
  ['Moderator', 'A test-only address set through the same <code>set-password</code> command used in production'],
  ['AI', 'Gemini disabled (fallback paths tested)'],
  ['Payments', 'A local stand-in for PayFast that checks signatures, confirms notifications and accepts cancellations. No real PayFast account is used.'],
  ['Operating system', 'Windows 11 (development PC); the same tests run in any environment with Node 24'],
], { widths: ['30%', '70%'] })}`,
    },
    {
      title: 'Automated test results',
      html: `
${note(`<p><strong>Result: 34 of 34 tests passed</strong>, 0 failed, in about 6 seconds plus the build (run on 1 December 2026, after the installable-app changes).</p>`)}
${table(['#', 'File', 'Test', 'Covers', 'Result'], auto.map(([f, t, r], i) => [String(i + 1), f, t, r, pass]), { widths: ['5%', '12%', '50%', '21%', '12%'], cls: 'compact' })}
<h3>3.1 Other checks on the same date</h3>
${table(['Check', 'Result'], [
  ['TypeScript: phone app', `${pass} no errors`],
  ['TypeScript: web app', `${pass} no errors`],
  ['Web production build', `${pass} main bundle about 176 KB compressed; each language a separate file of about 88 KB compressed. The service worker precaches 13 files (about 1 MB).`],
  ['Installable app (PWA) in a real browser', `${pass} the browser's installability check reports no errors, and the manifest has none. The service worker activates and controls the page after one reload. Offline, the app opens signed out (sign-in page) and signed in; the Food Guide, Ingredient Shelf, recipes and Budget Planner all work. The server sends <code>sw.js</code> and the manifest with <code>no-cache</code>. The Install app button and the iPhone steps show correctly.`],
  ['Afrihost deployment kit, run locally', `${pass} Caddy serves HTTPS and redirects http to https (308). The health check, the service worker headers and HSTS all pass through the proxy. <code>backup.sh</code> produced an archive with all five databases and the photos folder. ShellCheck reports no warnings. <code>caddy validate</code> and <code>docker compose config</code> pass. Not yet run on an Afrihost server (UAT-38).`],
  ['Phone app bundle (Android, expo export)', `${pass} 630 modules, includes the shared dictionaries`],
  ['Docker image build and start', `${pass} health check answers; the web app is served`],
  ['Translation coverage', `${pass} 1,761 of 1,761 strings in each of the 10 languages, including the guide's nutrition paragraphs, cooking steps and shelf nutrition texts. Checked with <code>node scripts/i18n-missing.mjs</code>; native-speaker review still to do.`],
  ['Natural Food Provision Guide in a real browser', `${pass} 50 cards with photos and credits (none broken), the foundation slideshow (next, previous, wrap-around, autoplay, constant height), card dialog, all four parts, meal finder (4 meals ready and 7 one ingredient away for the test selection), missing ingredient added to the grocery list and shown as added, isiZulu at phone width; no browser errors.`],
  ['Premium in a real browser (stand-in PayFast)', `${pass} signature accepted, payment confirmed, Premium on, free limit lifted, cancellation sent; no browser errors. Found and fixed: dates in languages without browser month names now show as 2026/12/23.`],
  ['Checkout against PayFast\'s real sandbox', '<span class="tag open">Not possible yet</span> PayFast\'s shared test merchant (10000100) rejected every signature, including PayFast\'s own published example. Needs the client\'s own sandbox account (UAT-22). This test did find one real bug, now fixed: brackets in the item name were not encoded the way PayFast expects.'],
], { widths: ['40%', '60%'] })}
<h3>3.2 Running the tests</h3>
${code(`cd backend
npm test          # builds the server, then runs test/*.test.mjs`)}`,
    },
    {
      title: 'User acceptance test script',
      html: `
<p>Run these on the demonstration or staging server with a fresh member account and a moderator account. Record Pass or Fail and any notes. "FR" references are to the Functional Specification (BTE-DOC-01).</p>
${table(['ID', 'Req.', 'Steps', 'Expected result', 'Result'], uat.map((r) => [...r, todo]), { widths: ['8%', '14%', '36%', '32%', '10%'], cls: 'compact' })}`,
    },
    {
      title: 'Coverage gaps and known issues',
      html: `
<h3>5.1 Not covered by automated tests</h3>
<ul>
<li>The web and phone user interfaces (no browser or device automation yet). Covered by the UAT script.</li>
<li>The phone app has been type-checked and bundled but <strong>not yet run on a physical phone</strong>.</li>
<li>Gemini responses (only the fallbacks are tested, because no key is configured).</li>
<li>A payment through PayFast itself (sandbox or live). The flow is tested against a stand-in; see UAT-22.</li>
<li>Nightly backups and restore (manual check recommended before launch; see BTE-DOC-05, section 6).</li>
<li>Load and performance testing.</li>
<li>Accessibility (screen readers, contrast) has not been formally assessed.</li>
<li>Translation quality: coverage is checked automatically, but correctness needs native speakers.</li>
</ul>
<h3>5.2 Known issues</h3>
${table(['#', 'Issue', 'Impact', 'Recommendation'], [
  ['1', 'Posts and comments cannot be edited, only deleted and shared again (the privacy policy now says so).', 'Minor inconvenience', 'Add editing in a later release.'],
  ['2', 'No email verification or reset by email.', 'Someone could register an address they do not own; resets need the team', 'Add an email service (next release).'],
  ['3', 'Rate-limit counters are kept in memory.', 'A server restart clears lockouts', 'Acceptable for launch; persist if abuse appears.'],
  ['4', 'Demonstration data is present (including a demo fast that has been running since seeding).', 'Not suitable for real users', 'Remove before launch (BTE-DOC-05, section 7.1).'],
  ['5', 'Prices and exchange rates have no review date.', 'Estimates may drift', 'Agree a review process (BTE-DOC-01, section 15).'],
  ['6', 'The free daily allowance of recipe ideas is counted in memory.', 'A server restart gives everyone a fresh allowance', 'Acceptable; store it in the database if it is abused.'],
  ['7', 'Fixed 27 November 2026: on a phone-width screen the floating menu button covered the label above the page title; the foundation banner now gives it room. A phone-width check of every page (360 and 390 px) found no sideways scrolling; the grocery list, which was 3 px too wide, was fixed and its buttons enlarged for fingers.', 'Resolved', 'None.'],
  ['8', 'The Natural Food Provision Guide\'s nutrition content has not yet been reviewed by a registered dietitian; its longer paragraphs are English-only until then.', 'Content accuracy; partly untranslated', 'Dietitian review (UAT-30), then translation and native-speaker review.'],
  ['10', 'Shelf serving sizes and nutrient values were recalculated on 27 November 2026 from standard composition tables so that each serving matches its recipe (for example dried beans: 16 servings of 60 g, matching 250 g for four). They still need dietitian review, and the rewritten nutrition text is English-only until then.', 'Content accuracy; partly untranslated', 'Dietitian review, then translation.'],
  ['11', 'Fixed 1 December 2026: offline, screens that need the server showed the browser\'s own "Failed to fetch". They now say "You are offline. This needs an internet connection, so try again when you are connected." in the chosen language.', 'Resolved', 'None.'],
  ['9', 'Some guide photographs are stand-ins from Wikimedia Commons rather than South African photos (one whole-chicken photo shows a foreign shop label).', 'Cosmetic', 'Replace with the client\'s own photos (BTE-DOC-05, Content maintenance).'],
], { widths: ['5%', '40%', '25%', '30%'], cls: 'compact' })}`,
    },
    {
      title: 'Acceptance sign-off',
      html: `
<p>By signing below the client confirms that the user acceptance tests in section 4 have been run and the results recorded, and accepts the product subject to the open items listed in the Project Status and Handover document (BTE-DOC-09).</p>
${table(['', 'Client', 'Development team'], [
  ['Name', '', ''],
  ['Role', '', ''],
  ['Signature', '<br><br>', '<br><br>'],
  ['Date', '', ''],
], { widths: ['20%', '40%', '40%'] })}`,
    },
    { title: 'Document control', html: control() },
  ],
};
